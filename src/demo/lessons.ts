import type { CatalogModuleItem, EvaluationQuestionAdmin } from '../shared/types';
import type { RoomDetail, RoomStage } from '../lib/roomTypes';
import { historyFor, learnerStreak } from './progress';

type Question = EvaluationQuestionAdmin & { explanation: string };
type Lesson = {
  objectives: string[];
  topic: string;
  reading: string;
  check: Question;
  pairs: [string, string][];
  order: string[];
  scenario: Question;
  evaluation: Question[];
};

function question(id: string, prompt: string, options: string[], correctIndex: number,
  explanation: string): Question {
  return { id, prompt, options, correctIndex, explanation };
}

// Kunci dan pembahasan hanya untuk penilaian lokal pada mode contoh.
export const lessons: Partial<Record<number, Lesson>> = {
  1: {
    objectives: ['Distinguish trends from comparisons', 'Measure change without assuming a cause'],
    topic: 'Charts',
    reading: 'A sample team closed 20, 25, 23 and 30 tickets over four consecutive weeks. '
      + 'To show change over time, plot weeks on the horizontal axis and tickets closed on the vertical axis. '
      + 'To compare several teams in one week, use bars starting at zero.\n\n'
      + 'The difference is 30 − 20 = 10 tickets. Compared with the initial 20 tickets, the increase is 10 ÷ 20 × 100% = 50%. '
      + 'The count fell in week three. The overall increase does not tell us what caused it.',
    check: question('grafik-cek', 'When did the number of tickets closed fall?', ['Week 1 to 2', 'Week 2 to 3', 'Week 3 to 4'], 1,
      'The count fell by two, from 25 to 23.'),
    pairs: [['Horizontal axis', 'Week'], ['Vertical axis', 'Tickets closed'], ['Change from start to finish', '10 tickets']],
    order: ['Check units and dates', 'Sort records by week', 'Plot the trend line', 'Write a conclusion and state its limits'],
    scenario: question('grafik-kasus', 'A colleague credits a new schedule for the increase. How do you respond?',
      ['Agree because the line goes up', 'Ignore week three', 'Check when the schedule changed and consider other factors'], 2,
      'The chart shows outcomes. You need more evidence to assess the effect of the schedule.'),
    evaluation: [
      question('grafik-1', 'Which chart shows the weekly trend?', ['Line chart', 'Pie chart', 'Map'], 0,
        'A line connects values in chronological order.'),
      question('grafik-2', 'What is the percentage increase from 20 to 30 tickets?', ['10%', '50%', '150%'], 1,
        'Divide the increase of 10 by the initial 20 to get 0.5.'),
      question('grafik-3', 'What does the vertical axis measure?', ['Day', 'Week', 'Tickets closed'], 2,
        'The height of each point shows how many tickets were closed.'),
      question('grafik-4', 'How would you compare four teams in the same week?', ['Bars starting at zero', 'Daily lines', 'Bars starting at 19'], 0,
        'Bars starting at zero keep lengths proportional to totals.'),
      question('grafik-5', 'Which statement fits 20, 25, 23 and 30 tickets?',
        ['The count always increased', 'It rose overall with a temporary dip', 'The new schedule definitely worked'], 1,
        'The final count was higher than the first, but week three was lower than week two.'),
    ],
  },
  2: {
    objectives: ['Separate findings from assumptions', 'Request a verifiable action'],
    topic: 'Reporting',
    reading: 'A team lead is deciding whether to change the review process. '
      + 'Of 12 reports this week, nine arrived on time and three arrived late. The cause is unknown.\n\n'
      + 'Start with the decision your reader needs to make. Give the findings, time frame and comparison. Flag uncertainties. '
      + 'End with an action, owner and deadline. For example, ask the team lead to check when the three reports arrived before Friday. '
      + 'Avoid assigning blame based on assumptions.',
    check: question('laporan-cek', 'Which finding can you verify?',
      ['The reviewer was too slow', 'All reports were late', 'Three of 12 reports were late'], 2,
      'The weekly records confirm that number.'),
    pairs: [['Finding', 'Nine reports were on time'], ['Assumption', 'The queue may be long'], ['Deadline', 'Before Friday']],
    order: ['Identify the decision', 'Verify the source numbers', 'Summarize findings and uncertainties', 'Propose an action with a deadline'],
    scenario: question('laporan-kasus', 'The lead asks why before arrival times are available. What do you send?',
      ['Known facts and a plan to investigate', 'Blame the reviewer', 'Report that everything arrived on time'], 0,
      'A useful report distinguishes facts from questions that need more work.'),
    evaluation: [
      question('laporan-1', 'What should you consider before choosing numbers for a report?', ['Font', 'Reader needs', 'Title color'], 1,
        'The decision determines which information matters.'),
      question('laporan-2', 'What share of reports were late?', ['25%', '9%', '75%'], 0,
        'Three of twelve is one quarter.'),
      question('laporan-3', 'Which statement signals uncertainty?', ['The team must be careless', 'Three reports were late', 'The cause is under review'], 2,
        'Initial records do not show the cause.'),
      question('laporan-4', 'Which proposal is easiest to act on?', ['Fix it soon', 'The lead checks the three arrival times before Friday', 'Everyone should work faster'], 1,
        'The reader knows who will do what and when.'),
      question('laporan-5', 'Which summary gives complete context?', ['This week 9 of 12 reports arrived on time', 'There were nine', 'Results were good'], 0,
        'The time frame, result and total are clear.'),
    ],
  },
};

function publicQuestion({ id, prompt, options }: Question) {
  return { id, prompt, options };
}

// Four short reading stages for the other catalog cards. These are original demo examples.
const outlines: Record<number, [string, string, string, string]> = {
  3: ['List deadlines for today.', 'Mark tasks that others are waiting for.', 'Set aside an hour for your top priority.', 'Compare your plan with time spent.'],
  4: ['Find a difference between two totals.', 'Check the units and dates in each source.', 'Look for duplicate transaction IDs.', 'Record the cause and evidence of the correction.'],
  5: ['Choose an observable event.', 'Explain its impact on team tasks.', 'Ask your colleague for their perspective.', 'Agree on one change and a review date.'],
  6: ['Define the decision needed.', 'Allocate time to each proposal.', 'Record decisions and reasons.', 'Share actions, owners and deadlines.'],
  7: ['Use one row for column headings.', 'Separate values from units.', 'Enter one record per row.', 'Test sorting a numeric column.'],
  8: ['Select a range including the header.', 'Put categories in pivot table rows.', 'Sum values by category.', 'Compare the result with the original total.'],
  9: ['Use the main point as the slide title.', 'Measure text contrast against the background.', 'Describe the chart trend.', 'Check the reading order.'],
  10: ['Pick a total to trace.', 'Recalculate from source rows.', 'Check how date filters affect the total.', 'Report the difference and show your calculations.'],
  11: ['Listen to the full concern.', 'Restate the main issue.', 'Confirm your understanding.', 'Ask what help is needed.'],
  12: ['Map the priorities of both teams.', 'Identify a shared outcome.', 'Test one small change with team representatives.', 'Set a time to review feedback.'],
};

export function moduleDetail(item: CatalogModuleItem): RoomDetail | undefined {
  const lesson = lessons[item.id];
  const outline = outlines[item.id];
  if (!lesson && !outline) return;
  const parts = lesson ? lessonParts(lesson) : outline.map((body, i) => ({
    title: body.slice(0, -1), body, minutes: Math.floor((item.estimatedMinutes ?? 0) * (i + 1) / 4) - Math.floor((item.estimatedMinutes ?? 0) * i / 4),
    practice: undefined,
  }));
  const { enrollment } = item;
  const completed = enrollment.status === 'completed';
  const { done, startedAt, submissions, receipts, lastStageKey, attempts } = historyFor(item.id, item.stageCount);
  const quiz = attempts.at(-1);
  const missing = parts.findIndex((_, i) => !done.has(i));
  const stages = parts.map(({ title, body, minutes, practice }, i): RoomStage => {
    const last = i === parts.length - 1;
    const locked = missing >= 0 && i > missing &&
      (item.navigationMode === 'sequential' || (item.navigationMode === 'hybrid' && last));
    const stageKey = item.code + '-' + (i + 1);
    const evaluation = last && item.requiresMandatoryEvaluation;
    return {
      id: item.id * 100 + i, stageKey, sortOrder: i, title,
      stageType: evaluation ? 'evaluation' : practice ? 'activity' : 'content',
      video: item.id === 1 && i === 0 ? {
        title: 'Tickets closed per week', url: new URL('./grafik.webm', import.meta.url).href,
      } : undefined,
      contentBody: body, estimatedMinutes: minutes, isRequired: true, practice,
      activityConfig: evaluation && lesson ? { questions: lesson.evaluation.map(publicQuestion) }
        : practice ? { prompt: 'Write your answer and explain your reasoning.' } : {},
      latestResponse: receipts.get(stageKey)?.at(-1) ?? null,
      submission: submissions.get(stageKey), isCompleted: done.has(i), isLocked: locked,
      lockReason: locked ? item.navigationMode === 'hybrid' ? 'Complete all earlier stages.'
        : 'Complete “' + parts[missing].title + '” first.' : null,
    };
  });
  return {
    module: { ...item, learningObjectives: lesson?.objectives ?? [item.summary ?? item.title], topics: [lesson?.topic ?? item.title],
      worksheetPrompt: null, evaluationPassingScore: 80 },
    stages, progress: {
      ...enrollment, enrolled: enrollment.status !== 'not_started', startedAt,
      lastStageKey: lastStageKey ?? null,
      completedStages: stages.filter(s => s.isCompleted).map(s => s.stageKey),
      worksheetSubmitted: false, evaluationPassed: completed && item.requiresMandatoryEvaluation, mandatoryRequirementsMet: completed, feedbackSubmitted: false,
    },
    bestEvaluationScore: attempts.length ? Math.max(...attempts.map(q => q.attempt.scorePercent)) : null,
    worksheet: null, quiz, latestEvaluationAttempt: quiz?.attempt ?? null, feedback: null,
    completion: { completed, completedAt: enrollment.completedAt, bonusXp: 0, awardedXp: completed ? item.baseXp : 0, streakUpdated: false,
      currentStreakWeeks: learnerStreak().currentStreakWeeks, remainingRequirements: completed ? [] : [item.requiresMandatoryEvaluation ? 'Complete every stage and pass the quiz.' : 'Complete every stage.'] },
  };
}

function lessonParts({ check, pairs, order, scenario, reading }: Lesson) {
  const choices = (q: Question) => [q.prompt, ...q.options].join('\n• ');
  const right = pairs.map(pair => pair[1]).reverse();
  const steps = [order[2], order[0], order[3], order[1]];
  return [
    { title: 'Introduction', body: reading, minutes: 4 },
    { title: 'Knowledge check', body: choices(check), minutes: 2,
      practice: { kind: 'knowledge_check' as const, question: publicQuestion(check) } },
    { title: 'Match the terms', body: pairs.map(pair => pair[0]).join(' · ') + '\nOptions ' + right.join(' · '), minutes: 3,
      practice: { kind: 'matching' as const, left: pairs.map(pair => pair[0]), right } },
    { title: 'Order the steps', body: steps.join('\n'), minutes: 3, practice: { kind: 'sequencing' as const, steps } },
    { title: 'Make a decision', body: choices(scenario), minutes: 3,
      practice: { kind: 'scenario' as const, question: publicQuestion(scenario) } },
    { title: 'Quiz', body: 'Answer five questions. Four correct answers meet the passing score of 80%.', minutes: 5 },
  ];
}
