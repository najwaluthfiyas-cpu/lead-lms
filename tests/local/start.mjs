// The parent knows only the dedicated Docker container. Never forward SQL,
// PG*, Firebase, NODE_OPTIONS, .env paths or Docker contexts to the child.
import { execFileSync, spawn } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import { existsSync, lstatSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { setTimeout as delay } from 'node:timers/promises';

if (process.env.NODE_ENV === 'production' || process.platform !== 'linux') throw Error('Linux development only.');
const label = createHash('sha256').update(process.cwd()).digest('hex').slice(0,16);
const directory = '/tmp/lead-s27-' + process.getuid() + '-' + label;
if (!existsSync(directory)) mkdirSync(directory, {mode:0o700});
const folder = lstatSync(directory);
if (!folder.isDirectory() || folder.uid !== process.getuid() || (folder.mode & 0o077)) throw Error('Unsafe Sample directory.');
const env = { PATH:process.env.PATH, HOME:directory, DOTENV_CONFIG_PATH:'/dev/null', NODE_ENV:'development' };
const docker = (...args) => execFileSync('docker',args,{env,encoding:'utf8',stdio:['ignore','pipe','inherit']}).trim();
const file = directory + '/instance.json';
const user = 'sample27';
const db = 'sample27_only';
const image = 'postgres:16-alpine';
if (!existsSync(file)) {
  env.POSTGRES_PASSWORD = randomBytes(32).toString('hex');
  const id = docker('run','-d','--label','lead.sample='+label,'-p','127.0.0.1::5432',
    '-e','POSTGRES_USER='+user,'-e','POSTGRES_DB='+db,'-e','POSTGRES_PASSWORD',image);
  writeFileSync(file,JSON.stringify({id,password:env.POSTGRES_PASSWORD}),{flag:'wx',mode:0o600});
  delete env.POSTGRES_PASSWORD;
}
const marker = lstatSync(file);
if (!marker.isFile() || marker.uid!==process.getuid() || marker.mode & 0o077) throw Error('Invalid Sample marker.');
const {id,password} = JSON.parse(readFileSync(file,'utf8'));
if (![id,password].every(x=>typeof x==='string' && /^[a-f0-9]{64}$/.test(x))) throw Error('Invalid Sample instance.');
const proof = docker('inspect','--format','{{.Config.Image}} {{index .Config.Labels "lead.sample"}}',id);
if (proof !== image+' '+label) throw Error('Not this checkout’s Sample container.');
if (docker('inspect','--format','{{.State.Running}}',id)!=='true') docker('start',id);
const port = /^127\.0\.0\.1:(\d+)$/.exec(docker('port',id,'5432/tcp'))?.[1];
if (!port) throw Error('Expected one loopback binding.');
for (let i=0;;i++) {
  try { docker('exec',id,'pg_isready','-h','127.0.0.1','-U',user,'-d',db); break; }
  catch { if (i>=60) throw Error('Sample PostgreSQL unavailable.'); await delay(500); }
}
console.log('Sample PostgreSQL 16 container:',id.slice(0,12));
Object.assign(env,{SQL_HOST:'127.0.0.1',SQL_PORT:port,SQL_DB_NAME:db,SQL_ADMIN_USER:user,SQL_ADMIN_PASSWORD:password});
const run = ['--import','tsx'];
for (const file of ['migrate','seed']) {
  execFileSync(process.execPath,[...run,'src/db/'+file+'.ts'],{
    env:{...env,SQL_USER:user,SQL_PASSWORD:password},stdio:'inherit',
  });
}
delete env.SQL_ADMIN_PASSWORD;
const child = spawn(process.execPath,[...run,'tests/local/server.mjs'],{
  env:{...env,SQL_USER:user,SQL_PASSWORD:password},stdio:['inherit','inherit','inherit','ipc'],
});
for (const signal of ['SIGINT','SIGTERM']) process.on(signal,()=>child.kill(signal));
child.on('exit',code=>{ process.exitCode=code ?? 1; });
