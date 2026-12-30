import * as dotenv from 'dotenv';
dotenv.config();

import { syncReferenceData } from './repository.ts';
import { syncKnowledgeResourceTypes } from './knowledge-repository.ts';
import { pool } from './index.ts';

async function main() {
  await syncReferenceData();
  await syncKnowledgeResourceTypes();
  console.log('Seeded roles, confirmed 3.3.9 XP rules, notification event types, and 7 official Knowledge Hub resource types.');
}

main()
  .catch((err) => {
    console.error('Seed script failed:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
