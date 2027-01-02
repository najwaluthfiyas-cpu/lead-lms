import type { ReportRoute } from '../lib/demoAdmin.ts';

export interface Filters {
  department?: string;
  moduleId?: number;
  from?: string;
  through?: string;
}

export interface ProgressRow {
  userId: number;
  name: string;
  department: string | null;
  moduleId: number;
  title: string;
  status: 'not_started' | 'in_progress' | 'completed';
}

export interface ReportRow extends ProgressRow {
  stage: string | null;
  finished: string[];
  submitted: boolean;
  attempts: { at: string; score: number; passed: boolean }[];
  best: number | null;
  base: number;
  bonus: number;
  total: number;
  weeks: string[];
}

export interface QuestionCount {
  revision: number;
  id: string;
  prompt: string;
  incorrect: number;
  attempts: number;
}

export interface LearningReport {
  filters: Filters;
  route: ReportRoute;
  departments: string[];
  modules: { id: number; title: string }[];
  summaries: {
    id: number; module: string; count: number; total: number; rate: number | null;
    questions: QuestionCount[];
    stopped: { stage: string; count: number }[];
    inProgress: number;
  }[];
  rows: ReportRow[];
  weekly: { monday: string; active: number }[];
}
