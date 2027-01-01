// Spawned only from the isolated Bun harness. No runnable test route or switch in server.ts.
import { once } from 'node:events';
if (process.env.SQL_HOST !== '127.0.0.1' || !/^(s20|s23)_push_[a-f0-9]{12}$/.test(process.env.SQL_DB_NAME)
  || process.env.SQL_USER !== 's20_runner' || process.env.SQL_PORT !== '5432' || !process.send) {
  throw new Error('Disposable test database required.');
}
const { createApp } = await import('../server.ts');
const { pool } = await import('../src/db/index.ts');
const server = createApp(async uid => {
  if (!uid.startsWith('sample23')) throw new Error('Invalid sample identity');
  return { uid, email:uid+'@example.invalid', email_verified:true, firebase:{sign_in_provider:'google.com'} };
}).listen(0,'127.0.0.1');
await once(server,'listening');
process.send(server.address().port);
process.on('disconnect', () => server.close(() => pool.end()));
