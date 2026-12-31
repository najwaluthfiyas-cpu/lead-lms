import { demoRole } from '../lib/demoAdmin';
import { checkRows, type Account, type PeopleAction, type RecordSummary } from '../lib/registry';
import { ROLE_LABELS } from '../shared/types';

const accounts: Account[] = [
  { id: 11, employeeCode: 'EX-11', fullName: 'Mika Awan (Sample)', email: 'mika@example.invalid',
    roles: ['employee'], isActive: true, completedModules: 2, inProgressModules: 1, totalXp: 150 },
  { id: 12, employeeCode: 'EX-12', fullName: 'Laras Pagi (Sample)', email: 'laras@example.invalid',
    roles: ['employee'], isActive: false, completedModules: 0, inProgressModules: 1, totalXp: 0 },
  { id: 13, employeeCode: 'EX-13', fullName: 'Sora Senja (Sample)', email: 'sora@example.invalid',
    roles: ['learning_academy'], isActive: true, completedModules: 0, inProgressModules: 0, totalXp: 0 },
  { id: 14, employeeCode: 'EX-14', fullName: 'Banyu Reka (Sample)', email: 'banyu@example.invalid',
    roles: ['system_admin'], isActive: true, completedModules: 0, inProgressModules: 0, totalXp: 0 },
];

export function peopleSnapshot() {
  if (demoRole() === 'system_admin') return { users: structuredClone(accounts) };
  if (demoRole() !== 'learning_academy') return null;
  const registry: RecordSummary[] = accounts.map(({ employeeCode, fullName, email, totalXp, completedModules, inProgressModules }) =>
    ({ employeeCode, fullName, email, totalXp, completedModules, inProgressModules }));
  return { registry };
}

export function applyPeopleAction(action: PeopleAction) {
  const denied = 'This action is unavailable for your demo role.';
  if (action.kind === 'register') {
    if (demoRole() !== 'learning_academy') return denied;
    const rows = checkRows(action.records, accounts);
    const issue = rows.find(row => row.status !== 'Valid');
    if (issue || !rows.length) return issue?.message ?? 'Select valid records.';
    for (const { record } of rows) {
      accounts.push({ ...record, id: accounts.length + 11, roles: [], isActive: false,
        completedModules: 0, inProgressModules: 0, totalXp: 0 });
    }
    return null;
  }
  if (demoRole() !== 'system_admin') return denied;
  const account = accounts.find(item => item.id === action.id);
  if (!account) return 'Check the selected account.';
  const provisioned = account.roles.length > 0;
  if (action.kind === 'deactivate' || action.kind === 'reactivate') {
    if (!provisioned || account.isActive !== (action.kind === 'deactivate')) return 'Check the account status.';
    account.isActive = action.kind === 'reactivate';
    return null;
  }
  if (action.kind !== 'provision' && action.kind !== 'assign') return denied;
  if (!Object.hasOwn(ROLE_LABELS, action.role) || (action.kind === 'assign' ? !account.isActive : provisioned)) {
    return 'Check the role and account status.';
  }
  account.roles = [action.role];
  account.isActive = true;
  return null;
}
