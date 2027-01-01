import type { HomeLevelStatus, XpMilestone } from './types.ts';

export const baseXp = { light: 50, standard: 100, extended: 150 } as const;

export const levels = [
  { title: 'New Learner', minXp: 0 },
  { title: 'Explorer', minXp: 100 },
  { title: 'Active Learner', minXp: 500 },
  { title: 'Dedicated Learner', minXp: 1000 },
  { title: 'Learning Enthusiast', minXp: 1750 },
  { title: 'Lifelong Learner', minXp: 2500 },
].map((level, i) => ({ ...level, levelNumber: i + 1 }));

export function levelForXp(totalXp: number, milestones: XpMilestone[] = levels): HomeLevelStatus {
  const current = milestones.filter(level => level.minXp <= totalXp).at(-1);
  const next = milestones.find(level => level.minXp > totalXp) ?? null;
  return {
    configured: !!milestones.length, configuredCount: milestones.length,
    status: milestones.length ? 'active' : 'pending', milestones,
    current: current ? { ...current, maxXp: next ? next.minXp - 1 : null } : null, next,
  };
}
