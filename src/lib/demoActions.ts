import { authFetch, isDemo } from './firebase';
import { previewCsv, type Account, type PeopleAction, type RecordSummary } from './registry';

const registry = '/api/admin/registry';
const accounts = '/api/admin/accounts';

async function request<T>(url: string, method = 'GET', payload?: unknown): Promise<T> {
  const response = await authFetch(url, { method, body:JSON.stringify(payload) });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Refresh and try again.');
  return data;
}

export type People = { registry?: RecordSummary[]; users?: Account[] };
export function loadPeople(academy: boolean) {
  return request<People>(academy ? registry : accounts);
}

export async function previewPeople(csv: string, records: RecordSummary[]) {
  if (isDemo) return previewCsv(csv,records);
  return request<ReturnType<typeof previewCsv>>(registry + '/preview','POST',{csv});
}

export async function updatePeople(action: PeopleAction, item?: Account): Promise<People> {
  if (import.meta.env.MODE === 'demo') {
    const { applyPeopleAction, peopleSnapshot } = await import('../demo/registry');
    const error = applyPeopleAction(action);
    if (error) throw new Error(error);
    const snapshot = peopleSnapshot();
    if (!snapshot) throw new Error('Select a staff demo role.');
    return snapshot;
  }
  const path = '/api/admin/users/' + item?.id;
  switch (action.kind) {
    case 'register': await request(registry,'POST',action.records[0]); break;
    case 'edit': await request(registry + '/' + action.record.employeeCode,'PATCH',action.record); break;
    case 'import': await request(registry + '/import','POST',{csv:action.csv,selected:action.selected}); break;
    case 'provision': await request(accounts + '/' + item?.employeeCode + '/provision','POST',
      {role:action.role,email:item?.email}); break;
    case 'assign': await request(path + '/roles','PUT',{roles:[action.role]}); break;
    case 'team': await request(path + '/team','PUT',{memberIds:action.memberIds}); break;
    default: await request(path + '/status','PUT',{isActive:action.kind === 'reactivate'});
  }
  try {
    return await loadPeople(!item);
  } catch {
    throw new Error('Saved. Close this dialog and refresh to see the changes.');
  }
}
