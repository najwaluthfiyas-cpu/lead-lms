import type { AdminUserRow, RoleCode, UserLearningSummary } from '../shared/types';

export type Registration = Pick<AdminUserRow, 'fullName' | 'email'> & { employeeCode: string };
export type RecordSummary = Registration & { linked?: boolean } & Pick<UserLearningSummary, 'completedModules' | 'inProgressModules' | 'totalXp'>;
export type Account = RecordSummary & Pick<AdminUserRow, 'id' | 'roles' | 'isActive'> & {
  unprovisioned?: boolean;
  awaitingBinding?: boolean;
  memberIds?: number[];
};
export type AccountAction =
  | { kind: 'team'; id: number; memberIds: number[] }
  | { kind: 'provision' | 'assign'; id: number; role: RoleCode }
  | { kind: 'deactivate' | 'reactivate'; id: number };
export type PeopleAction = AccountAction | { kind: 'register'; records: Registration[] }
  | { kind: 'edit'; record: Registration }
  | { kind: 'import'; csv: string; selected: number[] };
type RowStatus = 'Valid' | 'Duplicate' | 'Invalid';
export interface PreviewRow {
  line: number;
  record: Registration;
  status: RowStatus;
  message: string;
}

export const maxCsvBytes = 1_000_000;
export const maxRows = 500;
export const header = 'employee_id,full_name,email';

export function checkRows(records: Registration[], existing: Registration[]): PreviewRow[] {
  const codes = new Set(existing.map(item => item.employeeCode.toUpperCase()));
  const emails = new Set(existing.map(item => item.email.toLowerCase()));
  return records.map((raw, index) => {
    const line = index + 1;
    const employeeCode = raw.employeeCode.trim().toUpperCase();
    const fullName = raw.fullName.trim();
    const email = raw.email.trim().toLowerCase();
    const record = { employeeCode, fullName, email };
    const invalid = (message: string): PreviewRow => ({ line, record, status: 'Invalid', message });
    if ([employeeCode, fullName, email].some(cell => /^[=+@\-]/.test(cell.normalize('NFKC').trimStart()) ||
      /[\p{Cc}\p{Cf}\p{Cs}\ufffd]/u.test(cell))) return invalid('Remove formula prefixes or control characters.');
    if (employeeCode.length > 120 || fullName.length > 120 || email.length > 254) return invalid('Shorten this sample entry.');
    if (!/^[A-Z0-9][A-Z0-9_-]*$/.test(employeeCode)) return invalid('Enter an ID using letters, numbers, hyphens or underscores.');
    if (!fullName || !/\p{L}/u.test(fullName)) return invalid('Enter a sample name.');
    if (!/^[a-z0-9_+%-]+(?:\.[a-z0-9_+%-]+)*@example\.invalid$/.test(email)) {
      return invalid('Use a sample address ending in @example.invalid.');
    }
    if (codes.has(employeeCode) || emails.has(email)) {
      return { line, record, status: 'Duplicate', message: codes.has(employeeCode) ? 'ID already listed.' : 'Email already listed.' };
    }
    codes.add(employeeCode);
    emails.add(email);
    return { line, record, status: 'Valid', message: 'Ready to register.' };
  });
}

// Quoted commas and escaped quotes are valid. A broken quote must never shift later columns.
function csvFields(line: string) {
  const fields: string[] = [];
  let value = '';
  let quoted = false;
  let closed = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (quoted) {
      if (char !== '"') value += char;
      else if (line[i + 1] === '"') { value += '"'; i++; }
      else { quoted = false; closed = true; }
    } else if (char === ',') {
      fields.push(value.trim());
      value = '';
      closed = false;
    } else if (char === '"' && !value.trim() && !closed) {
      quoted = true;
    } else if (char === '"' || (closed && char.trim())) {
      return [];
    } else value += char;
  }
  return quoted ? [] : [...fields, value.trim()];
}

export function previewCsv(csv: string, existing: Registration[]) {
  if (new TextEncoder().encode(csv).length > maxCsvBytes) return { rows: [], error: 'Use a file of 1 MB or less.' };
  const [first, ...lines] = csv.replace(/^\uFEFF/, '').split(/\r\n?|\n/);
  const fields = csvFields(first);
  if (fields.length !== 3 || fields.join(',').toLowerCase() !== header) {
    return { rows: [], error: 'Use this header in order: ' + header };
  }
  const entries: { line: number; fields: string[] }[] = [];
  for (const [i, text] of lines.entries()) {
    if (!text.trim()) continue;
    if (entries.length >= maxRows) return { rows: [], error: 'Use up to 500 sample records.' };
    entries.push({ line: i + 2, fields: csvFields(text) });
  }
  const records = entries.map(({ fields }) => ({
    employeeCode: fields.length === 3 ? fields[0] : '', fullName: fields[1] ?? '', email: fields[2] ?? '',
  }));
  const rows = checkRows(records, existing).map((row, i) => ({
    ...row, line: entries[i].line, message: entries[i].fields.length === 3 ? row.message : 'Use three fields on one line. Check the quotes.',
  }));
  return { rows, error: rows.length ? '' : 'Add a row of sample data below the header.' };
}
