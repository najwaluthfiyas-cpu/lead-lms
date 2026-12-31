import type { AiCompanionMode } from '../shared/types';
import { materials } from './catalog';

const examples: [AiCompanionMode, string, string, number][] = [
  ['advisor', 'How do I get started with charts?',
    'Start with a table of data for two weeks. Create a chart, then compare its values with the original table.', 22],
  ['advisor', 'What should I do after creating a chart?',
    'Show the chart to a colleague. Ask what pattern they notice before you share your conclusion.', 40],
  ['tutor', 'When should I use a chart?',
    'Use a chart to show a pattern, such as weekly growth. A table may be easier to read when you need one exact value.', 40],
  ['tutor', 'How do I compare two cost lines?',
    'Compare the height of each line at the same usage level. Where the lines cross, both options cost the same.', 49],
  ['ask_anything', 'Where can I find a chart tutorial in the LMS?',
    'Open the Knowledge Hub guide below. Start by selecting the range of values you want to display.', 22],
  ['ask_anything', 'Is there a tool for comparing two rates?',
    'Open the Knowledge Hub tool below. Change the starting fee for one option and see how the intersection moves.', 49],
  ['practice_partner', 'Give me a cost comparison exercise.',
    'Option A starts at $10 plus $2 per unit. Option B starts at $4 plus $3 per unit. Plot both lines and explain when option A costs less.', 49],
  ['practice_partner', 'How can I practice describing a trend?',
    'Imagine weekly orders of 12, 18, and 15. Chart the numbers and describe the change in one sentence without guessing the cause.', 22],
];

export function companionExamples() {
  return examples.map(([mode, question, answer, resourceId]) => ({
    mode, question, answer, resourceId,
    title: materials.find(item => item.id === resourceId)?.title,
  })).filter(item => item.title);
}
