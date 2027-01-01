import { expect } from 'bun:test';

export async function checkResponses(client, origins) {
  const query = async (sql, args) => (await client.query(sql, args)).rows;
  let uid = 'sample23b';
  const [user] = await query('SELECT id FROM users WHERE uid=$1',[uid]);
  const question = { id:'q1', prompt:'Sample question', options:['One','Two'], correctIndex:1 };
  const fixture = async (requirement, mode='sequential') => {
    const [{id}] = await query(`INSERT INTO learning_modules
      (code,title,learning_tier,status,worksheet_requirement,navigation_mode)
      VALUES ($1,'Sample practice','light','published',$2,$3) RETURNING id`,
      ['S24-'+requirement,requirement,mode]);
    for (const [index,[key,type,config]] of [
      ['think','activity',{activityType:'reflection',prompt:'Sample reflection'}],
      ['check','activity',{activityType:'quiz',questions:[question]}],
      ['sheet','worksheet',{}],
      ['read','content',{}],
      ['test','evaluation',{questions:[question]}],
      ['review','feedback',{}],
    ].entries()) {
      await query(`INSERT INTO learning_stages
        (module_id,stage_key,sort_order,title,stage_type,activity_config,is_required)
        VALUES ($1,$2,$3,$2,$4,$5,$6)`,[id,key,index,type,config,!['evaluation','feedback'].includes(type)]);
    }
    return id;
  };
  let moduleId = await fixture('required');
  async function send(path='', body, process=0, identity=uid, status=200) {
    const method = body === undefined ? 'GET' : ['/worksheet','/position','/feedback'].includes(path) ? 'PUT' : 'POST';
    const r = await fetch(origins[process]+'/api/learning/modules/'+moduleId+path,{
      method, headers:{Authorization:'Bearer '+identity,'Content-Type':'application/json'},
      body:JSON.stringify(body),
    });
    const text = await r.text();
    expect([path,r.status]).toEqual([path,status]);
    expect(text).not.toMatch(/correctIndex|scoreKey|Drizzle|example.invalid/);
    if (!r.ok) expect(text).not.toContain('Sample Private');
    return JSON.parse(text).detail;
  }
  const submit = (key,answer,attemptNumber=1,process=0,status=200) =>
    send('/stages/'+key+'/complete',{activityResponse:answer,attemptNumber},process,uid,status);
  const draft = {status:'draft',responseText:'Sample Private'};
  const sheet = {...draft,status:'submitted'};
  const correct = {choices:[1]};
  const reflection = {response:'Sample Private'};
  await Promise.all([0,1].map(i=>send('/enroll',{},i)));
  await send('/feedback',{rating:4},0,uid,409);
  await send('/stages/think/complete',{},0,uid,400);
  for (const bad of [{},{response:' '},{response:1},correct,{...reflection,score:100}]) {
    await submit('think',bad,1,0,400);
  }
  await send('/stages/think/complete',{activityResponse:reflection,attemptNumber:1,userId:user.id},0,'sample23a',400);
  await submit('check',correct,1,0,409);
  await send('/position',{stageKey:'read'},0,uid,409);
  await send('/worksheet',sheet,0,uid,409);
  await send('/evaluation/attempt',{answers:{q1:1}},0,uid,409);
  for (const key of ['test','sheet']) await send('/stages/'+key+'/complete',{},0,uid,400);
  const exact = {response:'é'.repeat(9992)+'a'};
  expect(Buffer.byteLength(JSON.stringify(exact))).toBe(20000);
  await submit('think',{response:exact.response+'a'},1,0,400);
  expect((await send()).progress.completedStages).toEqual([]);
  const rows = () => query('SELECT * FROM activity_responses WHERE module_id=$1 ORDER BY id',[moduleId]);
  expect(await rows()).toHaveLength(0);
  await Promise.all([0,1].map(i=>submit('think',exact,1,i)));
  expect(await rows()).toHaveLength(1);
  expect((await send()).progress.lastStageKey).toBe('check');
  await submit('think',reflection,1,1,409);
  await submit('think',reflection,3,1,409);
  await submit('think',reflection,2,1);
  await submit('think',exact,1,0);
  expect((await rows()).map(r=>r.attempt_number)).toEqual([1,2]);
  for (const bad of [reflection,{choices:[]},{choices:[2]},{choices:['1']},{choices:[1,0]}]) {
    await submit('check',bad,1,0,400);
  }
  await submit('check',{choices:[0]});
  const wrong = await send('',undefined,1);
  expect(wrong.stages[1].isCompleted).toBe(false);
  expect(wrong.stages[1].latestResponse.scorePercent).toBe(0);
  expect(wrong.stages[0].latestResponse.answer).toEqual(reflection);
  await submit('check',{choices:[0]},2);
  await Promise.all([0,1].map(i=>submit('check',correct,3,i)));
  expect((await rows()).map(r=>r.score_percent)).toEqual([null,null,0,0,100]);
  await send('/position',{stageKey:'think',userId:user.id},1,'sample23a',400);
  await send('/position',{stageKey:'think'});
  await submit('check',correct,3,1);
  expect((await send('',undefined,1)).progress.lastStageKey).toBe('think');
  await send('/worksheet',draft);
  const reread = await send('',undefined,1);
  expect(reread.worksheet.status).toBe('draft');
  expect(reread.progress.worksheetSubmitted).toBe(false);
  expect(reread.progress.lastStageKey).toBe('sheet');
  expect(reread.completion.completed).toBe(false);
  await send('/stages/read/complete',{},1,uid,409);
  const other = await send('?userId='+user.id,undefined,1,'sample23a');
  expect(other.worksheet).toBeNull();
  expect(other.progress.lastStageKey).toBeNull();
  expect(other.stages.every(s=>!s.latestResponse)).toBe(true);
  await send('/worksheet',{...draft,responseText:'Outdated'},0,uid,409);
  sheet.previousUpdatedAt = reread.worksheet.updatedAt;
  await Promise.all([0,1].map(i=>send('/worksheet',sheet,i)));
  await send('/worksheet',draft,0,uid,409);
  expect((await send()).worksheet.status).toBe('submitted');
  await Promise.all([0,1].map(i=>send('/stages/read/complete',{},i)));
  const done = await send();
  expect(done.completion.completed).toBe(true);
  expect(done.completion.awardedXp).toBe(50);
  expect(done.progress.completedStages).toEqual(['think','check','sheet','read']);
  await send('/evaluation/attempt',{answers:{}},0,uid,400);
  expect((await send('/feedback',{rating:4})).progress.feedbackSubmitted).toBe(true);
  for (const table of ['module_progress','completion_records','xp_transactions','worksheet_submissions']) {
    expect(await query('SELECT * FROM '+table+' WHERE module_id=$1',[moduleId])).toHaveLength(1);
  }
  expect(await query(`SELECT activity_key FROM activity_events WHERE module_id=$1
    AND event_type IN ('stage_completed','worksheet_submitted')`,[moduleId])).toHaveLength(4);
  for (const req of ['none','optional']) {
    moduleId = await fixture(req,'guided_flexible');
    await Promise.all([0,1].map(i=>send('/enroll',{},i)));
    await send('/worksheet',draft,0,uid,req==='none'?400:200);
    await Promise.all([submit('think',reflection),submit('check',correct,1,1)]);
    const result = await send('/stages/read/complete',{});
    expect(result.completion.completed).toBe(true);
    expect(result.progress.worksheetSubmitted).toBe(false);
    expect(result.stages.some(s=>s.stageType==='worksheet')).toBe(req==='optional');
    if (req==='optional') await send('/worksheet',{...sheet,previousUpdatedAt:result.worksheet.updatedAt});
    expect(await query('SELECT * FROM xp_transactions WHERE module_id=$1',[moduleId])).toHaveLength(1);
  }
  // Independent rollback fixture. Keep S23's shared write budget intact.
  uid = 'sample23a';
  // Force a late failure in the disposable database after the answer, event,
  // progress and completion have been written. Sequence increments survive rollback.
  const [module] = await query(`INSERT INTO learning_modules(code,title,learning_tier,status)
    VALUES ('S24-atomic','Sample atomic','light','published') RETURNING id`);
  moduleId = module.id;
  await query(`INSERT INTO learning_stages(module_id,stage_key,title,stage_type,activity_config)
    VALUES ($1,'only','Sample activity','activity',$2)`,[moduleId,{activityType:'scenario',questions:[question]}]);
  await query(`CREATE SEQUENCE sample_failure;
    CREATE FUNCTION sample_xp_failure() RETURNS trigger LANGUAGE plpgsql AS $$
    BEGIN
      IF nextval('sample_failure') = 1 THEN RAISE EXCEPTION 'Sample Private'; END IF;
      RETURN NEW;
    END $$;
    CREATE TRIGGER sample_fail_once BEFORE INSERT ON xp_transactions FOR EACH ROW
      WHEN (NEW.module_id = ${moduleId}) EXECUTE FUNCTION sample_xp_failure()`);
  await submit('only',correct,1,0,403);
  await Promise.all([0,1].map(i=>send('/enroll',{},i)));
  const before = await send();
  await submit('only',correct,1,0,500);
  expect(await send()).toEqual(before);
  for (const table of ['activity_events','activity_responses','completion_records','xp_transactions']) {
    const list = await query('SELECT * FROM '+table+' WHERE module_id=$1',[moduleId]);
    expect(list).toHaveLength(table==='activity_events' ? 1 : 0);
  }
  await Promise.all([0,1].map(i=>submit('only',correct,1,i)));
  expect(await rows()).toHaveLength(1);
  expect((await send()).completion.awardedXp).toBe(50);
  expect(await query('SELECT * FROM xp_transactions WHERE module_id=$1',[moduleId])).toHaveLength(1);
  expect(await query('SELECT * FROM completion_records WHERE module_id=$1',[moduleId])).toHaveLength(1);
  expect(JSON.stringify(await query('SELECT * FROM audit_logs'))).not.toContain('Sample Private');
}
