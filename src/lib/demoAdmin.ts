import { SYSTEM_ADMIN_ONLY_ROUTES, type RoleCode } from '../shared/types';

let role: RoleCode = 'employee';

export function demoRole() { return role; }

export function selectDemoRole(next: RoleCode) {
  role = next;
}

export function allowsDemoRoute(role: RoleCode, route: string) {
  if (role === 'employee') return false;
  if (route === 'admin-dashboard') return true;
  const system = SYSTEM_ADMIN_ONLY_ROUTES.some(name => name === route);
  return role === 'system_admin' ? system : !system;
}

export type ReportRoute = 'learning-evaluation' | 'activity-monitoring' | 'learning-analytics';
export interface Cohort {
  module: string;
  enrolled: number;
  started: number;
  assessed: number;
  passed: number;
  completed: number;
}

export function reportRows(route: ReportRoute, cohorts: Cohort[]) {
  return cohorts.map(row => {
    const total = route === 'learning-evaluation' ? row.assessed : row.enrolled;
    const count = route === 'learning-evaluation' ? row.passed
      : route === 'activity-monitoring' ? row.started : row.completed;
    return { module: row.module, count, total, rate: total ? Math.round(100 * count / total) : null };
  });
}

export interface AcademySample {
  pending: number;
  cohorts: Record<string, Cohort[]>;
  levels: { title: string; minXp: number }[];
  tiers: { tier: string; xp: number }[];
  messages: string[][];
  resources: { id: number; title: string; category: string; type: string }[];
}

export interface SystemSample {
  users: Array<Pick<import('../shared/types').AdminUserRow, 'id' | 'fullName' | 'employeeCode' | 'isActive' | 'roles'> &
    Pick<import('../shared/types').UserLearningSummary, 'totalXp' | 'completedModules' | 'inProgressModules'>>;
}
