import { learnerTotals, sampleLearner } from './totals';
import { demoRole } from '../lib/demoAdmin';
import { previewCsv, checkRows, type Account, type PeopleAction, type RecordSummary } from '../lib/registry';
import { ROLE_LABELS } from '../shared/types';

const accounts: (Account & RecordSummary)[] = [
  { id: 11, employeeCode: 'EX-11', fullName: 'Mika Awan (Sample)', email: 'mika@example.invalid',
    roles: ['employee'], isActive: true, completedModules: 2, inProgressModules: 1, totalXp: 150 },
  { id: 12, employeeCode: 'EX-12', fullName: 'Laras Pagi (Sample)', email: 'laras@example.invalid',
    roles: ['employee'], isActive: false, completedModules: 0, inProgressModules: 1, totalXp: 0 },
  { id: 13, employeeCode: 'EX-13', fullName: 'Sora Senja (Sample)', email: 'sora@example.invalid',
    roles: ['learning_academy'], isActive: true, completedModules: 0, inProgressModules: 0, totalXp: 0 },
  { id: 14, employeeCode: 'EX-14', fullName: 'Banyu Reka (Sample)', email: 'banyu@example.invalid',
    roles: ['system_admin'], isActive: true, completedModules: 0, inProgressModules: 0, totalXp: 0 },
  { id: 15, ...sampleLearner, roles: ['employee'], isActive: true,
    completedModules: 0, inProgressModules: 0, totalXp: 0 },
];

export function peopleSnapshot() {
  if (demoRole() === 'system_admin') return { users: structuredClone(accounts.map(({ completedModules, inProgressModules, totalXp, ...account }) => account)) };
  if (demoRole() !== 'learning_academy') return null;
  const learner = learnerTotals();
  const registry: RecordSummary[] = accounts.map(({ roles, employeeCode, fullName, email, totalXp, completedModules, inProgressModules }) =>
    ({ linked: !!roles.length, employeeCode, fullName, email, ...(employeeCode === sampleLearner.employeeCode
      ? { totalXp: learner.totalXp, completedModules: learner.completed.length, inProgressModules: learner.active.length }
      : { totalXp, completedModules, inProgressModules }) }));
  return { registry };
}

export function applyPeopleAction(action: PeopleAction): string | null {
  const denied = 'This action is unavailable for your demo role.';
  if (action.kind === 'edit') {
    if (demoRole() !== 'learning_academy') return denied;
    const item = accounts.find(a => a.employeeCode === action.record.employeeCode);
    const [row] = checkRows([action.record], accounts.filter(a => a !== item));
    if (!item || row.status !== 'Valid' || (item.roles.length && item.email !== row.record.email)) return 'Check the record.';
    Object.assign(item, row.record);
    return null;
  }
  if (action.kind === 'import') {
    if (demoRole() !== 'learning_academy') return denied;
    const rows = previewCsv(action.csv, accounts).rows.filter(r => action.selected.includes(r.line));
    if (rows.length !== action.selected.length || rows.some(r => r.status !== 'Valid')) return 'Preview rows again.';
    return applyPeopleAction({kind:'register',records:rows.map(r => r.record)});
  }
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
  if (account.id === 14) return 'You cannot change your own access.';
  if (action.kind === 'team') {
    if (!account.isActive || account.roles.join() !== 'employee' || action.memberIds.some(id =>
      !accounts.some(a => a !== account && a.id === id && a.isActive && a.roles.join() === 'employee'))) return denied;
    account.memberIds = action.memberIds;
    return null;
  }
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
  if (action.role !== 'employee') {
    account.memberIds = [];
    for (const a of accounts) if (a.memberIds) a.memberIds = a.memberIds.filter(id => id !== account.id);
  }
  account.roles = [action.role];
  account.isActive = true;
  return null;
}
