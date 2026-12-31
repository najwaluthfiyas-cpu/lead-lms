import type { PeopleAction } from './registry';

// No HTTP route exists for S22. Keep the sample command inside the demo bundle.
export async function updatePeople(action: PeopleAction) {
  if (import.meta.env.MODE !== 'demo') throw new Error('Sample only.');
  const { applyPeopleAction, peopleSnapshot } = await import('../demo/registry');
  const error = applyPeopleAction(action);
  if (error) throw new Error(error);
  const snapshot = peopleSnapshot();
  if (!snapshot) throw new Error('Select a staff demo role.');
  return snapshot;
}
