// Hanya pilihan tampilan. Data dan progres tetap dibaca melalui authFetch.
export type DemoLearner = 'new' | 'learning' | 'finished';
export let demoLearner: DemoLearner = 'learning';

export function selectDemoLearner(value: DemoLearner) {
  demoLearner = value;
}
