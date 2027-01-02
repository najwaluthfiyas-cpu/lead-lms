import 'dotenv/config';

import { syncReferenceData } from './repository.ts';
import { syncKnowledgeResourceTypes } from './knowledge-repository.ts';
import { pool } from './index.ts';

async function main() {
  const { SQL_HOST, SQL_DB_NAME, SQL_USER, SQL_PASSWORD } = process.env;
  if (!SQL_HOST || !SQL_DB_NAME || !SQL_USER || !SQL_PASSWORD) {
    throw new Error('Incomplete database settings.');
  }
  await syncReferenceData();
  await syncKnowledgeResourceTypes();
  console.log('Seeded roles, six XP levels, confirmed 3.3.9 XP rules, notification event types, and 8 official Knowledge Hub resource types.');
}

main()
  .catch(() => {
    console.error('Seed failed. Check SQL settings and run db:migrate first.');
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
