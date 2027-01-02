import type { Express, RequestHandler } from 'express';
import { z } from 'zod';
import { PeopleError } from '../db/accounts.ts';
import { reportAccess, academyReport, teamProgress, worksheet } from '../db/reports.ts';
import { requireRole, type AuthRequest } from './auth.ts';

const id = z.int().positive().max(2147483647);
const filters = z.strictObject({
  department:z.string().max(500).optional(), moduleId:id.optional(),
  from:z.iso.date().optional(), through:z.iso.date().optional(),
}).refine(f => !f.from || !f.through || f.from<=f.through);
const input = z.strictObject({ filters, route:z.enum(['learning-evaluation','activity-monitoring','learning-analytics']) });
const download = input.extend({version:z.string().regex(/^[a-f0-9]{64}$/)});
const review = z.strictObject({ filters, userId:id }).refine(v=>!!v.filters.moduleId);

export function reportRoutes(app:Express, auth:RequestHandler) {
  function handle(kind:'view'|'export'|'worksheet'|'team'): RequestHandler[] {
    const team = kind==='team';
    return [auth,requireRole(team?'employee':'learning_academy'),async (req:AuthRequest,res) => {
      const actor = req.currentUser!.id;
      try {
        const result = await reportAccess<unknown>(actor,team,async (tx,members) => {
          if (team) return teamProgress(tx,members,id.parse(Number(req.params.userId)));
          if (kind==='worksheet') {
            const data = review.parse(req.body);
            return worksheet(tx,actor,data.filters,data.userId);
          }
          if (kind==='export') {
            const data = download.parse(req.body);
            return academyReport(tx,actor,data.route,data.filters,data.version);
          }
          const data = input.parse(req.body);
          return academyReport(tx,actor,data.route,data.filters);
        });
        if (typeof result==='string') res.attachment('sample-learning.csv').type('text/csv').send(result);
        else res.json(result);
      } catch(error) {
        if (error instanceof PeopleError) res.status(error.status).json({error:error.message});
        else if (error instanceof z.ZodError) res.status(400).json({error:'Check the filters and try again.'});
        else res.status(503).json({error:'Could not load the report. Try again.'});
      }
    }];
  }
  app.post('/api/admin/reports',...handle('view'));
  app.post('/api/admin/reports/export',...handle('export'));
  app.post('/api/admin/reports/worksheet',...handle('worksheet'));
  app.get('/api/employee/team/:userId/report',...handle('team'));
}
