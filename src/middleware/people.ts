import type { Express, RequestHandler } from 'express';
import { z } from 'zod';
import { maxRows } from '../lib/registry.ts';
import type { AccessOptions } from '../db/access.ts';
import { assignedTeam, changeAccount, PeopleError, provision } from '../db/accounts.ts';
import { accountList, importRecords, preview, register, registryList } from '../db/registry.ts';
import type { RoleCode } from '../shared/types.ts';
import { requireRole, type AuthRequest } from './auth.ts';

const id = z.number().int().positive().max(2147483647);
const role = z.enum(['employee','learning_academy','system_admin']);
const record = z.strictObject({ employeeCode:z.string(), fullName:z.string(), email:z.string() });
const file = z.strictObject({ csv:z.string() });

export function peopleRoutes(app: Express, auth: RequestHandler, options: AccessOptions) {
  function allow(required: RoleCode, handler: (actor: number, req: AuthRequest) => Promise<unknown>): RequestHandler[] {
    return [auth, requireRole(required), async (req: AuthRequest, res) => {
      const actor = req.currentUser!;
      if (actor.primaryRole !== required || !actor.email.trim().toLowerCase().endsWith('@example.invalid')) {
        res.status(403).json({ error:'Check your sample role.' });
        return;
      }
      try {
        res.json(await handler(actor.id, req));
      } catch (error) {
        if (error instanceof PeopleError) res.status(error.status).json({ error:error.message });
        else if (error instanceof z.ZodError) res.status(400).json({ error:'Check your entries and try again.' });
        else res.status(503).json({ error:'Could not process this request. Refresh and try again.' });
      }
    }];
  }
  const registry = '/api/admin/registry';
  const accounts = '/api/admin/accounts';
  const user = '/api/admin/users/:userId';
  const target = (req: AuthRequest) => id.parse(Number(req.params.userId));
  app.get(registry, ...allow('learning_academy', registryList));
  app.post(registry, ...allow('learning_academy', (actor, req) => register(actor, record.parse(req.body))));
  app.patch(registry + '/:code', ...allow('learning_academy', (actor, req) =>
    register(actor, record.parse(req.body), req.params.code)));
  app.post(registry + '/preview', ...allow('learning_academy', (_, req) => preview(file.parse(req.body).csv)));
  app.post(registry + '/import', ...allow('learning_academy', (actor, req) => {
    const input = file.extend({ selected:z.array(id).min(1).max(maxRows) }).parse(req.body);
    return importRecords(actor,input.csv,input.selected);
  }));
  app.get(accounts, ...allow('system_admin', accountList));
  app.post(accounts + '/:code/provision', ...allow('system_admin', (actor, req) => {
    const input = z.strictObject({ role, email:z.email() }).parse(req.body);
    return provision(actor,req.params.code,input.email,input.role,options);
  }));
  app.put(user + '/roles', ...allow('system_admin', (actor, req) =>
    changeAccount(actor,target(req),z.strictObject({ roles:z.array(role).length(1) }).parse(req.body))));
  app.put(user + '/status', ...allow('system_admin', (actor, req) =>
    changeAccount(actor,target(req),z.strictObject({ isActive:z.boolean() }).parse(req.body))));
  app.put(user + '/team', ...allow('system_admin', (actor, req) =>
    changeAccount(actor,target(req),z.strictObject({ memberIds:z.array(id) }).parse(req.body))));
  app.get('/api/employee/team', ...allow('employee', async actor => {
    const members = await assignedTeam(actor);
    if (!members.length) throw new PeopleError(403, 'No assigned team.');
    return { members };
  }));
}
