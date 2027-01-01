import { and, eq, or, sql } from 'drizzle-orm';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { z } from 'zod';
import { resolvePrimaryRole, type AccessCode, type AuthUserProfile, type RoleCode } from '../shared/types.ts';
import { db } from './index.ts';
import { peopleLock } from './people-lock.ts';
import { registry } from './people-schema.ts';
import { userPasswordAccess } from './password-schema.ts';
import { auditLogs, roles, userRoles, users } from './schema.ts';

const credentials = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(1),
}).strict();

export interface AccessOptions {
  initialAdminEmail?: string;
  provisionSample?: (input: { email: string; initialPassword: string }) => Promise<boolean>;
  // Test-only adapter. Must authenticate the current password for this exact
  // identity and confirm replacement at the provider before returning true.
  changeInitialPassword?: (input: z.infer<typeof credentials> & { uid: string; email: string }) => Promise<boolean>;
}

type AccessResult = { code: AccessCode } | { profile: AuthUserProfile } | { changed: true };

export async function syncAuthenticatedUser(
  identity: DecodedIdToken,
  options: AccessOptions,
  change?: { body: unknown },
): Promise<AccessResult> {
  const { uid, email_verified, auth_time } = identity;
  const provider = identity.firebase?.sign_in_provider;
  if (email_verified !== true || typeof uid !== 'string' || !uid.trim() || uid.startsWith('pending:') ||
      !z.email().safeParse(identity.email).success || (provider !== 'password' && provider !== 'google.com')) {
    return { code: 'NOT_INVITED' };
  }
  const email = identity.email!.toLowerCase();
  const candidate = provider === 'password' && email.endsWith('@example.invalid') &&
    email === options.initialAdminEmail?.trim().toLowerCase();

  return db.transaction(async (tx): Promise<AccessResult> => {
    // Lock before looking up either identity. Unlike a per-process mutex this
    // also orders concurrent bootstrap requests and role writes across apps.
    if (candidate) await tx.execute(sql.raw(peopleLock));
    const matches = await tx.select().from(users)
      .where(or(eq(users.uid, uid), sql`lower(trim(${users.email})) = ${email}`))
      .orderBy(users.id).for('update');
    if (matches.length > 1) return { code: 'NOT_INVITED' };
    const [account] = matches;
    const pending = account?.uid.startsWith('pending:');
    let roleCodes: RoleCode[];
    let adminRoleId: number | undefined;
    if (account) {
      if (account.email.trim().toLowerCase() !== email || (!pending && account.uid !== uid)) {
        return { code: 'NOT_INVITED' };
      }
      if (!account.isActive) return { code: 'ACCOUNT_INACTIVE' };
      const assigned = await tx.select({ code: roles.code }).from(userRoles)
        .innerJoin(roles, eq(userRoles.roleId, roles.id)).where(eq(userRoles.userId, account.id));
      roleCodes = assigned.map(row => row.code).filter((role): role is RoleCode =>
        role === 'employee' || role === 'learning_academy' || role === 'system_admin');
      if (!roleCodes.length) return { code: 'NOT_INVITED' };
    } else {
      if (!candidate) return { code: 'NOT_INVITED' };
      const [reserved] = await tx.select({ code: registry.employeeCode }).from(registry).where(eq(registry.email, email));
      if (reserved) return { code: 'NOT_INVITED' };
      const [admin] = await tx.select({ id: roles.id }).from(roles).where(eq(roles.code, 'system_admin'));
      if (!admin) return { code: 'NOT_INVITED' };
      const [active] = await tx.select({ id: users.id }).from(users)
        .innerJoin(userRoles, eq(userRoles.userId, users.id))
        .where(and(eq(userRoles.roleId, admin.id), eq(users.isActive, true))).limit(1);
      if (active) return { code: 'NOT_INVITED' };
      adminRoleId = admin.id;
      roleCodes = ['system_admin'];
    }

    const [access] = account ? await tx.select().from(userPasswordAccess)
      .where(eq(userPasswordAccess.userId, account.id)).for('update') : [];
    // Only a previously bound Google identity can use the legacy path.
    // No automatic linking, role assignment or change to its profile.
    const legacyGoogle = account && !pending && !access;
    if (legacyGoogle ? provider !== 'google.com' : provider !== 'password') return { code: 'NOT_INVITED' };
    if (!legacyGoogle && (!Number.isSafeInteger(auth_time) || auth_time <= 0)) return { code: 'SIGN_IN_AGAIN' };

    if (!legacyGoogle && !access?.changedAt) {
      if (!change) return { code: 'PASSWORD_CHANGE_REQUIRED' };
      const parsed = credentials.safeParse(change.body);
      if (!options.changeInitialPassword || !email.endsWith('@example.invalid') ||
          !parsed.success || parsed.data.currentPassword === parsed.data.newPassword) {
        return { code: 'PASSWORD_CHANGE_FAILED' };
      }
      const confirmed = await options.changeInitialPassword({ uid, email, ...parsed.data });
      if (confirmed !== true) return { code: 'PASSWORD_CHANGE_FAILED' };

      let userId: number;
      if (account) {
        userId = account.id;
        if (pending) {
          await tx.update(users).set({ uid }).where(eq(users.id, userId));
          await tx.insert(auditLogs).values({ actorUserId: userId, action: 'user.identity_bound', resourceType: 'users' });
        }
      } else {
        const [created] = await tx.insert(users).values({ uid, email, fullName: 'Sample Admin' }).returning();
        userId = created.id;
        await tx.insert(userRoles).values({ userId, roleId: adminRoleId! });
        await tx.insert(auditLogs).values({
          actorUserId: userId, action: 'system.bootstrap_admin_assigned', resourceType: 'user_roles',
        });
      }
      const changedAt = sql`clock_timestamp()`;
      await tx.insert(userPasswordAccess).values({ userId, changedAt })
        .onConflictDoUpdate({ target: userPasswordAccess.userId, set: { changedAt } });
      await tx.insert(auditLogs).values({ actorUserId: userId, action: 'auth.password_changed', resourceType: 'users' });
      return { changed: true };
    }
    if (!account || pending) return { code: 'NOT_INVITED' };
    // Refreshing an old ID token does not change the time of authentication.
    if (access?.changedAt && auth_time * 1000 <= access.changedAt.getTime()) return { code: 'SIGN_IN_AGAIN' };
    if (change) return { code: 'PASSWORD_CHANGE_FAILED' };
    return { profile: {
      id: account.id, uid: account.uid, email: account.email, fullName: account.fullName,
      avatarUrl: account.avatarUrl, department: account.department, jobTitle: account.jobTitle,
      employeeCode: account.employeeCode, isActive: account.isActive,
      lastLoginAt: account.lastLoginAt?.toISOString() ?? null, createdAt: account.createdAt.toISOString(),
      roles: roleCodes, primaryRole: resolvePrimaryRole(roleCodes),
    } };
  });
}
