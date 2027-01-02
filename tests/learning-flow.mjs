import { reportChecks } from "./reports.mjs";
import { expect } from 'bun:test';
import { contracts, receipts } from './learning-contract.mjs';
import { publishSamples } from './local/modules.mjs';

export async function checkLearningFlow(client,origins) {
  const rows = async(sql,args)=>(await client.query(sql,args)).rows;
  const prefix = 'sample23flow'+Date.now();
  async function create(key,role) {
    const uid = prefix+key;
    const [{id}] = await rows("INSERT INTO users(uid,email,full_name) VALUES ($1,$2,'Sample learner') RETURNING id",
      [uid,uid+'@example.invalid']);
    await rows('INSERT INTO user_roles(user_id,role_id) SELECT $1,id FROM roles WHERE code=$2',[id,role]);
    return {uid,id};
  }
  const author = await create('a','learning_academy');
  const user = await create('e','employee');
  const reports = reportChecks({rows,origin:origins[1],author,user,create});
  const [{id}] = await rows('SELECT id FROM module_categories ORDER BY id LIMIT 1');
  await publishSamples(origins[0],author.uid,id);
  async function call(path,schema,method='GET',body,worker=0) {
    const res = await fetch(origins[worker]+'/api/'+path,{method,headers:{
      Authorization:'Bearer '+user.uid,'Content-Type':'application/json'},body:JSON.stringify(body)});
    const data = await res.json();
    expect(JSON.stringify(data)).not.toMatch(/correctIndex|explanation|criterion|verifier/);
    if (res.status===409) return receipts.error.parse(data);
    expect([path,res.status]).toEqual([path,200]);
    return schema.parse(data);
  }
  const catalog = 'learning/modules';
  for (const [route,schema] of Object.entries(contracts)) await call(route,schema);
  const found = await call(catalog+'?search=S27-',contracts[catalog]);
  expect(found.modules).toHaveLength(2);
  for (const mod of found.modules) {
    const required = mod.code==='S27-A';
    const path = catalog+'/'+mod.id;
    const write = (suffix,body,method='POST',worker=0,schema=receipts.save)=>
      call(path+'/'+suffix,schema,method,body,worker);
    await call(path,receipts.detail);
    await write('enroll',{},'POST',0,receipts.detail);
    await write('position',{stageKey:'content'},'PUT',1,receipts.position);
    await write('stages/content/complete',{});
    const pair = async (suffix,data,method='POST',schema)=> Promise.all([0,1].map(i=>write(suffix,data,method,i,schema)));
    const activity = await pair('stages/activity/complete',{activityResponse:{response:'Sample plan'},attemptNumber:1});
    const sheet = await pair('worksheet',{responseText:'Sample worksheet',status:'submitted'},'PUT');
    const sum = replies=>replies.reduce((n,r)=>n+r.granted.bonusXp,0);
    expect([sum(activity),sum(sheet)]).toEqual(required?[7,11]:[0,0]);
    const answers = Object.fromEntries([0,1,1,1,1].map((n,i)=>['check-'+i,n]));
    const fail = await write('evaluation/attempt',{answers,previousAttemptId:null},'POST',0,receipts.evaluation);
    expect([fail.result.attempt.scorePercent,fail.granted.baseXp]).toEqual([60,0]);
    answers['check-3']=0;
    const attempts = await pair('evaluation/attempt',{answers,previousAttemptId:fail.result.attempt.id},'POST',receipts.evaluation);
    expect(attempts.filter(a=>a.code==='STALE_RESPONSE')).toHaveLength(1);
    const pass = attempts.find(a=>a.result);
    expect([pass.result.attempt.scorePercent,pass.granted.baseXp,pass.detail.completion.completed])
      .toEqual([80,required?0:50,!required]);
    const ledger = ()=>rows('SELECT xp_delta FROM xp_transactions WHERE user_id=$1 AND module_id=$2 ORDER BY id',[user.id,mod.id]);
    expect((await ledger()).map(t=>t.xp_delta)).toEqual(required?[7,11]:[50]);
    if (required) {
      await reports.pending(mod.id);
      const feedback = await pair('feedback',{rating:4},'PUT');
      expect(feedback.map(r=>r.granted.baseXp).sort()).toEqual([0,100]);
      expect((await ledger()).map(t=>t.xp_delta)).toEqual([7,11,100]);
    }
    const {detail} = await call(path,receipts.detail,'GET',undefined,1);
    expect([detail.completion.completed,detail.progress.feedbackSubmitted]).toEqual([true,required]);
  }
  const read = route=>call(route,contracts[route]);
  const {myLearning} = await read('employee/my-learning');
  const {dashboard} = await read('employee/home-dashboard');
  const {summary} = await read('employee/learning-summary');
  expect(myLearning.records.map(r=>[r.status,r.evaluationAttemptsCount,r.bestEvaluationScore]))
    .toEqual([['completed',2,80],['completed',2,80]]);
  expect(myLearning.records.reduce((n,r)=>n+r.awardedXp+r.bonusXp,0)).toBe(168);
  expect(summary.recentXpTransactions.reduce((n,r)=>n+r.xpDelta,0)).toBe(168);
  expect([dashboard.gamification.totalXp,dashboard.snapshot.completedTotal,summary.totalXp,summary.level.current.title])
    .toEqual([168,2,168,'Explorer']);
  expect(dashboard.gamification.streak).toEqual(summary.streak);
  await reports.finished(found.modules.find(m=>m.code==="S27-A").id);
}
