export const levels = [
  { title: 'New Learner', minXp: 0 },
  { title: 'Explorer', minXp: 100 },
  { title: 'Active Learner', minXp: 500 },
  { title: 'Dedicated Learner', minXp: 1000 },
  { title: 'Learning Enthusiast', minXp: 1750 },
  { title: 'Lifelong Learner', minXp: 2500 },
].map((level, i) => ({ ...level, levelNumber: i + 1 }));
