import { once } from 'node:events';
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { setTimeout as delay } from 'node:timers/promises';
import express from 'express';
import { buildSample } from './build.mjs';
import { publishSamples } from './modules.mjs';

if (!process.send || process.env.NODE_ENV!=='development' || process.env.SQL_HOST!=='127.0.0.1' ||
    process.env.SQL_DB_NAME!=='sample27_only' || process.env.SQL_USER!=='sample27' ||
    process.env.DOTENV_CONFIG_PATH!=='/dev/null') throw Error('Run dev:local only.');
const { createApp } = await import('../../server.ts');
const { pool } = await import('../../src/db/index.ts');
const { loginLimit } = await import('../../src/middleware/limits.ts');
const { safeError } = await import('../../src/middleware/security.ts');
const random = () => randomBytes(24).toString('hex');
const hash = (value,salt) => promisify(scrypt)(value,salt,64);
const host = '127.0.0.1';
const port = 3270;
const app = express();
const sessions = new Map();
const cookie = 'sample27';
const lifetime = 30*60*1000;

function issue(uid,email) {
  const proof = random();
  const session = { proof,nonce:random(),expires:Date.now()+lifetime,
    identity:{uid,email,email_verified:true,auth_time:Math.floor(Date.now()/1000),firebase:{sign_in_provider:'password'}} };
  sessions.set(proof,session);
  return session;
}
function sessionFor(req) {
  const proof = req.headers.cookie?.match(/(?:^|;\s*)sample27=([a-f0-9]{48})(?:;|$)/)?.[1];
  const current = sessions.get(proof);
  return current?.expires>Date.now() ? current : null;
}
async function authenticate(email,password) {
  if (typeof email!=='string'||typeof password!=='string'||!password||password.length>512) return;
  const {rows:[row]} = await pool.query(`
    SELECT u.uid,c.salt,c.verifier FROM sample.credentials c JOIN users u ON u.id=c.id WHERE u.email=$1`,[email]);
  if (row && timingSafeEqual(row.verifier,await hash(password,row.salt))) return row.uid;
}
const api = createApp(async proof=>{
  const session = sessions.get(proof);
  if (!session || session.expires<=Date.now()) throw Error('Sign in again.');
  return session.identity;
},{
  async changeInitialPassword({uid,email,currentPassword,newPassword}) {
    if (newPassword.length>512 || await authenticate(email,currentPassword)!==uid) return false;
    const salt = random();
    const result = await pool.query(`UPDATE sample.credentials SET salt=$1, verifier=$2
      WHERE id=(SELECT id FROM users WHERE uid=$3)`,[salt,await hash(newPassword,salt),uid]);
    return result.rowCount===1;
  },
});

async function seed() {
  const client = await pool.connect();
  const setup = random();
  const logins = [];
  try {
    await client.query('BEGIN');
    await client.query("SELECT pg_advisory_xact_lock(hashtext('sample27'))");
    if ((await client.query("SELECT to_regclass('sample.credentials') AS ready")).rows[0].ready) {
      await client.query('COMMIT');
      const {rows} = await client.query('SELECT count(*)::int AS count FROM module_editions');
      if (rows[0].count<2) throw Error('Incomplete Sample setup. Preserve the container for inspection.');
      console.log('Existing Sample sandbox. Use your previous Sample sign-in.');
      return;
    }
    await client.query('CREATE SCHEMA sample; CREATE TABLE sample.credentials(id integer PRIMARY KEY REFERENCES users(id), salt text, verifier bytea)');
    for (const key of ['academy','employee1','employee2','employee3']) {
      const email = key+'@example.invalid';
      const password = randomBytes(9).toString('base64url');
      const salt = random();
      const {rows:[{id}]} = await client.query(
        'INSERT INTO users(uid,email,full_name) VALUES ($1,$2,$3) RETURNING id',[key,email,'Sample '+key]);
      await client.query('INSERT INTO user_roles(user_id,role_id) SELECT $1,id FROM roles WHERE code=$2',
        [id,key==='academy'?'learning_academy':'employee']);
      await client.query('INSERT INTO user_password_access(user_id) VALUES($1)',[id]);
      await client.query('INSERT INTO sample.credentials VALUES($1,$2,$3)',
        [id,salt,await hash(key==='academy'?setup:password,salt)]);
      logins.push({email,password});
    }
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally { client.release(); }

  // Complete the Academy first-login handshake before publishing. The temporary
  // listener has no sign-in endpoint and accepts only private in-process proofs.
  const internal = api.listen(0,host);
  await once(internal,'listening');
  try {
    const origin = 'http://'+host+':'+internal.address().port;
    const {email,password} = logins[0];
    const initial = issue(await authenticate(email,setup),email);
    const changed = await fetch(origin+'/api/auth/initial-password',{method:'POST',
      headers:{Authorization:'Bearer '+initial.proof,'Content-Type':'application/json'},
      body:JSON.stringify({currentPassword:setup,newPassword:password})});
    if (!changed.ok || !(await changed.json()).changed) throw Error('Sample password setup failed.');
    await delay(1050);
    const author = issue(await authenticate(email,password),email);
    const {rows:[{id}]} = await pool.query('SELECT id FROM module_categories ORDER BY id LIMIT 1');
    await publishSamples(origin,author.proof,id);
    console.log('Sample only. Use fictional passwords. Keep these local. Employee passwords must change.');
    for (const login of logins) console.log(login.email,login.password);
  } finally { sessions.clear(); internal.close(); }
}

app.use((req,res,next)=>{
  const address = host+':'+port;
  res.set('Cache-Control','no-store');
  res.set('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'");
  if (req.headers.host!==address || (req.headers.origin && req.headers.origin!=='http://'+address) ||
      ['cross-site','same-site'].includes(req.get('Sec-Fetch-Site'))) return res.sendStatus(403);
  next();
});
app.all('/sample-session',loginLimit,express.json({limit:'4kb'}),async(req,res,next)=>{
  try {
    for (const [proof,s] of sessions) if (s.expires<=Date.now()) sessions.delete(proof);
    let current = sessionFor(req);
    if (req.method==='POST' || req.method==='DELETE') {
      if (req.headers.origin!=='http://'+host+':'+port) return res.sendStatus(403);
      // A stale tab must not revoke a newer user's session.
      if (req.method==='DELETE' && current && current.nonce!==req.body?.nonce) {
        return res.json({nonce:null});
      }
      if (current) sessions.delete(current.proof);
      current=null;
      res.clearCookie(cookie);
      if (req.method==='POST') {
        const {email,password}=req.body;
        const uid = await authenticate(email,password);
        if (!uid) return res.sendStatus(401);
        current=issue(uid,email);
        res.cookie(cookie,current.proof,{httpOnly:true,sameSite:'strict',maxAge:lifetime});
      }
    }
    res.json({nonce:current?.nonce ?? null});
  } catch (error) { next(error); }
});
app.use((req,_res,next)=>{
  const current = sessionFor(req);
  const bearer = req.headers.authorization;
  delete req.headers.authorization;
  if (current && bearer==='Bearer '+current.nonce) req.headers.authorization='Bearer '+current.proof;
  next();
});
app.use(api);
app.use(express.static(await buildSample()));
app.use('/src/assets',express.static('src/assets'));
app.use(safeError);
await seed();
const server = app.listen(port,host);
await once(server,'listening');
console.log('Sample only: http://'+host+':'+port);
function stop() { server.close(async()=>{ await pool.end(); process.exit(0); }); }
for (const signal of ['SIGTERM','SIGINT','disconnect']) process.on(signal,stop);
