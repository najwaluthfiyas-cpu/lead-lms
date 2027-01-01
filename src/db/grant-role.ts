import * as dotenv from 'dotenv';
dotenv.config();

import { pool } from './index.ts';
import { grantOrRevokeRoleViaCli, listUsersWithRoles } from './repository.ts';
import type { RoleCode } from '../shared/types.ts';

const VALID_ROLES: RoleCode[] = ['employee', 'learning_academy', 'system_admin'];

function getFlagValue(args: string[], prefix: string): string | undefined {
  const match = args.find((arg) => arg.startsWith(`${prefix}=`));
  return match ? match.slice(prefix.length + 1).trim() : undefined;
}

async function main() {
  const args = process.argv.slice(2);

  if (args.includes('--list')) {
    const users = await listUsersWithRoles();
    console.log(
      JSON.stringify(
        users.map((u) => ({ id: u.id, roles: u.roles, isActive: u.isActive })),
        null,
        2,
      ),
    );
    return;
  }

  const email = getFlagValue(args, '--email');
  const roleArg = getFlagValue(args, '--role');
  const reason = getFlagValue(args, '--reason');
  const revoke = args.includes('--revoke');

  if (!email || !roleArg) {
    console.error(
      'Usage:\n' +
        '  npm run rbac:grant -- --email=sample@example.invalid --role=employee [--reason="Dual workspace"]\n' +
        '  npm run rbac:grant -- --email=sample@example.invalid --role=employee --revoke\n' +
        '  npm run rbac:grant -- --list',
    );
    process.exitCode = 1;
    return;
  }

  if (!VALID_ROLES.includes(roleArg as RoleCode)) {
    console.error(`Invalid role. Allowed values: ${VALID_ROLES.join(', ')}`);
    process.exitCode = 1;
    return;
  }

  const result = await grantOrRevokeRoleViaCli({
    email,
    roleCode: roleArg as RoleCode,
    mode: revoke ? 'revoke' : 'grant',
    reason,
  });

  const { changed, beforeRoles, afterRoles } = result;
  console.log(JSON.stringify({ changed, beforeRoles, afterRoles }, null, 2));
}

main()
  .catch(() => {
    console.error('RBAC CLI operation failed. Check the sample account and role.');
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
