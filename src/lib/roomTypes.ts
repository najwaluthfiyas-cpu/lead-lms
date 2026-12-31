import type {
  EvaluationAttemptResult, EvaluationQuestionPublic, LearningStagePublic, ModuleDetailPayload,
} from '../shared/types';

export type Practice =
  | { kind: 'knowledge_check' | 'scenario'; question: EvaluationQuestionPublic }
  | { kind: 'matching'; left: string[]; right: string[] }
  | { kind: 'sequencing'; steps: string[] };

export type PracticeResult = { choices: number[]; correct: boolean; explanation: string };
export type QuizResult = EvaluationAttemptResult & {
  review: { selected: string; expected: string; explanation: string }[];
};

export type RoomStage = LearningStagePublic & {
  practice?: Practice;
  submission?: PracticeResult;
  video?: { url: string; title: string };
};

export type RoomDetail = Omit<ModuleDetailPayload, 'stages'> & {
  stages: RoomStage[];
  quiz?: QuizResult;
};
