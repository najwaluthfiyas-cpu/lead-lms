import assert from 'node:assert/strict';
import test from 'node:test';
import { checkRows, header, previewCsv } from '../lib/registry.ts';
import { applyPeopleAction, peopleSnapshot } from './registry.ts';
import { allowsDemoRoute, selectDemoRole } from '../lib/demoAdmin.ts';

const record = { employeeCode: 'DEMO-19', fullName: 'Nila (Sample)', email: 'nila@example.invalid' };
test('CSV classifies each sample row before registration and never reads extra privilege fields', () => {
  const csv = '\uFEFF' + header + '\r\nEX-3,"Sora, ""Blue""",blue@example.invalid\r\n\nex-3,Mika,a@example.invalid\n' +
    'EX-4,Laras,BLUE@EXAMPLE.INVALID\nEX-5,Test,user@bad\nEX-6,Sora\nEX-7,"Unclosed,a@example.invalid\nDEMO-19,Biru,other@example.invalid';
  const { rows } = previewCsv(csv, [record]);
  assert.deepEqual(rows.map(row => row.status), ['Valid','Duplicate','Duplicate','Invalid','Invalid','Invalid','Duplicate']);
  assert.equal(rows[0].record.fullName, 'Sora, "Blue"');
  assert.equal(rows[1].line, 4);
  assert.ok(previewCsv(header + ',role\nA,B,c@example.invalid,system_admin', []).error);
  assert.ok(previewCsv(header, []).error);
  assert.ok(checkRows([{ ...record, fullName: ' ' }], [])[0].status === 'Invalid');
});

test('registration and lifecycle are separate, protected and preserve learning records', () => {
  const register = { kind: 'register', records: [{ ...record, roles: ['system_admin'], password: 'ignored' }] };
  for (const role of ['employee', 'learning_academy', 'system_admin']) {
    assert.equal(allowsDemoRoute(role, 'employee-registry'), role === 'learning_academy');
  }
  selectDemoRole('employee');
  assert.equal(peopleSnapshot(), null);
  assert.ok(applyPeopleAction(register));
  assert.ok(applyPeopleAction({kind:'deactivate',id:11}));
  selectDemoRole('learning_academy');
  assert.equal(applyPeopleAction(register), null);
  assert.ok(applyPeopleAction(register));
  assert.ok(applyPeopleAction({kind:'assign',id:11,role:'system_admin'}));
  assert.ok(applyPeopleAction({kind:'deactivate',id:11}));
  assert.ok(peopleSnapshot().registry.every(item => !('roles' in item) && !('isActive' in item)));
  selectDemoRole('system_admin');
  assert.ok(applyPeopleAction(register));
  const pending = peopleSnapshot().users.find(item => item.employeeCode === record.employeeCode);
  assert.deepEqual(pending.roles, []);
  assert.equal(pending.isActive, false);
  assert.ok(!('password' in pending));
  const provision = {kind:'provision',id:pending.id,role:'employee'};
  assert.equal(applyPeopleAction(provision), null);
  assert.ok(applyPeopleAction(provision));
  assert.ok(applyPeopleAction({kind:'assign',id:pending.id,role:'supervisor'}));
  assert.equal(applyPeopleAction({kind:'assign',id:pending.id,role:'learning_academy'}),null);
  const before = peopleSnapshot().users[0];
  assert.equal(applyPeopleAction({kind:'deactivate',id:11}),null);
  assert.deepEqual(peopleSnapshot().users[0],{ ...before, isActive:false });
  assert.ok(applyPeopleAction({kind:'assign',id:11,role:'employee'}));
  assert.equal(applyPeopleAction({kind:'reactivate',id:11}),null);
  assert.deepEqual(peopleSnapshot().users[0],before);
});

test('sample import rejects formulas, malformed cells and batches above test limits', () => {
  for (const prefix of ['=', '+', '-', '@', '\t=', '＝', '＋', '－', '＠']) {
    for (const field of Object.keys(record)) {
      assert.equal(checkRows([{ ...record, [field]: ' ' + prefix + record[field] }], [])[0].status, 'Invalid');
    }
  }
  const file = n => header + '\n' + Array.from({length:n}, (_, i) => i + ',Sample,s' + i + '@example.invalid').join('\n');
  assert.equal(previewCsv(file(500), []).rows.length, 500);
  assert.ok(previewCsv(file(501), []).error);
  assert.ok(previewCsv(file(1) + 'é'.repeat(500000), []).error);
  for (const fullName of ['Sample\0', 'Sam\tple', 'Sample\ufffd']) {
    assert.equal(checkRows([{...record, fullName}], [])[0].status, 'Invalid');
  }
});
