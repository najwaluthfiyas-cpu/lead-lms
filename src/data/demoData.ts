// DEMO preview data used ONLY for visual shell layouts before business modules
// are connected to live learning catalog records. Every view rendering these
// items MUST display an explicit "DEMO" label.

export interface DemoModule {
  id: string;
  code: string;
  title: string;
  category: string;
  tier: 'Light' | 'Standard' | 'Extended';
  baseXp: 50 | 100 | 150;
  estimatedMinutes: number;
  progressPercent: number;
  completedStages: number;
  totalStages: number;
  requiresWorksheet: boolean;
  requiresEvaluation: boolean;
  imageSrc: string;
  imageAlt: string;
}

export const DEMO_MODULES: DemoModule[] = [
  {
    id: 'demo-leadership-01',
    code: 'LDR-204',
    title: 'Adaptive People Leadership',
    category: 'Leadership & Management',
    tier: 'Extended',
    baseXp: 150,
    estimatedMinutes: 90,
    progressPercent: 64,
    completedStages: 4,
    totalStages: 6,
    requiresWorksheet: true,
    requiresEvaluation: true,
    imageSrc: '/src/assets/images/module_leadership_room_1798081429738.jpg',
    imageAlt: 'Corporate leadership workshop inside a sunlit meeting room',
  },
  {
    id: 'demo-data-01',
    code: 'DTA-102',
    title: 'Practical Data Literacy for Decisions',
    category: 'Digital & Analytics',
    tier: 'Standard',
    baseXp: 100,
    estimatedMinutes: 60,
    progressPercent: 35,
    completedStages: 2,
    totalStages: 5,
    requiresWorksheet: false,
    requiresEvaluation: true,
    imageSrc: '/src/assets/images/module_data_desk_1798081428238.jpg',
    imageAlt: 'Clean learning workspace desk with laptop and linen notebook',
  },
  {
    id: 'demo-comms-01',
    code: 'COM-118',
    title: 'Constructive Coaching Conversations',
    category: 'Communication & Culture',
    tier: 'Light',
    baseXp: 50,
    estimatedMinutes: 30,
    progressPercent: 100,
    completedStages: 3,
    totalStages: 3,
    requiresWorksheet: false,
    requiresEvaluation: false,
    imageSrc: '/src/assets/images/module_mentoring_chat_1798081429164.jpg',
    imageAlt: 'Two corporate professionals in a mentoring conversation',
  },
];

// Displayed exclusively inside "My Learning" per platform specification
export const DEMO_LEARNING_DISTRIBUTION = [
  { tier: 'Light Learning', baseXp: 50, completedModules: 3, sharePercent: 38, color: '#15803D' },
  { tier: 'Standard Learning', baseXp: 100, completedModules: 3, sharePercent: 37, color: '#11468F' },
  { tier: 'Extended Learning', baseXp: 150, completedModules: 2, sharePercent: 25, color: '#041562' },
];

export const DEMO_RECOMMENDED_MODULES: Array<{
  id: string;
  code: string;
  title: string;
  category: string;
  tier: 'Light' | 'Standard' | 'Extended';
  baseXp: 50 | 100 | 150;
  estimatedMinutes: number;
  reason: string;
  imageSrc: string;
  imageAlt: string;
}> = [
  {
    id: 'demo-rec-01',
    code: 'PRD-115',
    title: 'Cross-Functional Problem Framing',
    category: 'Problem Solving & Agility',
    tier: 'Standard',
    baseXp: 100,
    estimatedMinutes: 55,
    reason: 'Matches your leadership path',
    imageSrc: '/src/assets/images/module_leadership_room_1798081429738.jpg',
    imageAlt: 'Team collaborating on structured problem framing in a bright room',
  },
  {
    id: 'demo-rec-02',
    code: 'DTA-205',
    title: 'Communicating Insights with Clarity',
    category: 'Digital & Analytics',
    tier: 'Light',
    baseXp: 50,
    estimatedMinutes: 35,
    reason: 'Follow-up to Data Literacy',
    imageSrc: '/src/assets/images/module_data_desk_1798081428238.jpg',
    imageAlt: 'Focused laptop workspace for preparing data narratives',
  },
];

export const DEMO_NEW_CONTENT: Array<{
  id: string;
  type: 'Micro-Module' | 'Guide' | 'Case Study';
  title: string;
  category: string;
  publishedLabel: string;
  durationLabel: string;
  imageSrc: string;
  imageAlt: string;
}> = [
  {
    id: 'demo-new-01',
    type: 'Micro-Module',
    title: 'Psychological Safety in Hybrid Stand-Ups',
    category: 'Communication & Culture',
    publishedLabel: 'Added this week',
    durationLabel: '20 min',
    imageSrc: '/src/assets/images/module_mentoring_chat_1798081429164.jpg',
    imageAlt: 'Colleagues discussing hybrid team practices',
  },
  {
    id: 'demo-new-02',
    type: 'Guide',
    title: 'Running Effective Quarterly Retrospectives',
    category: 'Leadership & Management',
    publishedLabel: 'Added 4 days ago',
    durationLabel: '15 min read',
    imageSrc: '/src/assets/images/module_leadership_room_1798081429738.jpg',
    imageAlt: 'Bright workshop room ready for a team retrospective',
  },
  {
    id: 'demo-new-03',
    type: 'Case Study',
    title: 'Building KPI Dashboards Teams Actually Read',
    category: 'Digital & Analytics',
    publishedLabel: 'Added last week',
    durationLabel: '25 min',
    imageSrc: '/src/assets/images/module_data_desk_1798081428238.jpg',
    imageAlt: 'Desk setup displaying clean analytics notes',
  },
];

export const DEMO_WEEKLY_ACTIVITY = [
  { week: 'W45', active: true, activities: 2 },
  { week: 'W46', active: true, activities: 1 },
  { week: 'W47', active: true, activities: 3 },
  { week: 'W48', active: true, activities: 2 },
  { week: 'W49', active: false, activities: 0 },
  { week: 'W50', active: true, activities: 2 },
  { week: 'W51', active: true, activities: 1 },
  { week: 'W52', active: true, activities: 2 },
];

export const DEMO_ADMIN_COMPLETION_TREND = [
  { month: 'Jul', rate: 62 },
  { month: 'Aug', rate: 68 },
  { month: 'Sep', rate: 71 },
  { month: 'Oct', rate: 74 },
  { month: 'Nov', rate: 79 },
  { month: 'Dec', rate: 83 },
];

export const DEMO_NOTIFICATIONS = [
  {
    id: 'demo-n1',
    category: 'Weekly Consistency',
    title: 'Keep your weekly learning streak active',
    body: 'Complete at least one qualifying learning activity before Sunday to maintain your weekly consistency.',
    mechanism: 'Weekly Digest',
    timeLabel: '2 hours ago',
    read: false,
  },
  {
    id: 'demo-n2',
    category: 'Learning Reminder',
    title: 'Continue Adaptive People Leadership',
    body: 'Two required stages and one worksheet remain before Base XP is eligible to be awarded.',
    mechanism: 'In-App',
    timeLabel: 'Yesterday',
    read: false,
  },
  {
    id: 'demo-n3',
    category: 'Learning Reinforcement',
    title: 'Review key coaching takeaways',
    body: 'A scheduled reflection prompt based on your completion timing for Constructive Coaching Conversations.',
    mechanism: 'Reinforcement',
    timeLabel: '3 days ago',
    read: true,
  },
];
