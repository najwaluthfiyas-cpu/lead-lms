import { levelForXp } from '../shared/levels';
import { modules } from './catalog';

export const sampleLearner = {
  fullName: 'Nara Langit (Sample)', email: 'contoh@example.invalid', employeeCode: 'DEMO',
};

export function achievements(completed: { baseXp: number }[]) {
  const totalXp = completed.reduce((sum, m) => sum + m.baseXp, 0);
  return { totalXp, level: levelForXp(totalXp) };
}

export function learnerTotals() {
  const completed = modules.filter(m => m.enrollment.status === 'completed');
  const active = modules.filter(m => m.enrollment.status === 'in_progress');
  const { totalXp, level } = achievements(completed);
  return { completed, active, totalXp, level };
}
