import { expect } from 'bun:test';

// Only this disposable fixture chooses amounts. No catalog-wide enablement.
export async function checkBonus(client, origins) {
  const rows = async (sql, args) => (await client.query(sql, args)).rows;
  const identity = async (suffix, role='employee') => {
    const uid = 'sample23bonus'+suffix;
    const [{id}] = await rows('INSERT INTO users(uid,email,full_name) VALUES ($1,$2,$3) RETURNING id',
      [uid,uid+'@example.invalid','Sample Bonus']);
    await rows('INSERT INTO user_roles(user_id,role_id) SELECT $1,id FROM roles WHERE code=$2',[id,role]);
    return { id, uid };
  };
  const academy = await identity('academy','learning_academy');
  const first = await identity('first');
  const second = await identity('second');
  const request = async (path, body, worker=0, user=first, expected=200) => {
    const response = await fetch(origins[worker]+'/api/'+path,{
      headers:{Authorization:'Bearer '+user.uid,'Content-Type':'application/json'},
      method:body ? path.endsWith('/worksheet') ? 'PUT':'POST':'GET',body:JSON.stringify(body),
    });
    const text = await response.text();
    expect([path,response.status]).toEqual([path,expected]);
    expect(text).not.toMatch(/correctIndex|Sample Private|example.invalid|bonus:module:|"criterion"/);
    return JSON.parse(text);
  };
  const fixture = async (name, requirement) => {
    const [{id}] = await rows(`INSERT INTO learning_modules
      (code,title,learning_tier,status,worksheet_requirement,navigation_mode,required_stages_config)
      VALUES ($1,'Sample bonus','light','published',$2,'guided_flexible','["core"]') RETURNING id`,
      ['S25-'+name,requirement]);
    const add = async (key,type,required,bonus,amount,active=true,eligible=true) => {
      const worksheet = type==='worksheet';
      const config = worksheet ? {bonus} : {bonus,activityType:'quiz',
        questions:[{id:'q',prompt:'Sample check',options:['A','B'],correctIndex:1}]};
      await rows(`INSERT INTO learning_stages(module_id,stage_key,title,stage_type,is_required,activity_config)
        VALUES ($1,$2,$2,$3,$4,$5)`,[id,key,type,required,config]);
      if (amount!==undefined) await rows(`INSERT INTO xp_rules
        (rule_code,award_type,xp_amount,is_active,is_eligible,description,updated_by)
        VALUES ($1,'bonus',$2,$3,$4,'Sample bonus',$5)`,
        ['bonus:module:'+id+':'+(worksheet ? 'worksheet':'activity:'+key),amount,active,eligible,academy.id]);
    };
    const valid = {enabled:true,criterion:'stage_completed'};
    await add('core','activity',true,valid,7);
    await add('extra','activity',false,valid,7);
    await add('sheet','worksheet',requirement==='required',{enabled:true,criterion:'worksheet_submitted'},11);
    const path = 'learning/modules/'+id;
    const submit = (key,worker=0,user=first,status=200,choice=1,attemptNumber=1) =>
      request(path+'/stages/'+key+'/complete',{activityResponse:{choices:[choice]},attemptNumber},worker,user,status);
    const enroll = (user=first) => request(path+'/enroll',{},0,user);
    return {id,path,submit,enroll,add,valid};
  };

  const {id,path,submit,enroll,add,valid} = await fixture('optional','optional');
  await add('off','activity',false,{...valid,enabled:false},7);
  await add('bad','activity',false,{...valid,criterion:'worksheet_submitted'},7);
  await add('missing','activity',false,undefined,7);
  await add('unpriced','activity',false,valid);
  await add('zero','activity',false,valid,0);
  await add('inactive','activity',false,valid,7,false);
  await add('ineligible','activity',false,valid,7,true,false);
  await enroll();
  await request(path+'/stages/extra/complete',{bonus:valid,attemptNumber:1,activityResponse:{choices:[1]}},0,first,400);
  const ledger = () => rows(`SELECT t.transaction_type AS kind,t.xp_delta AS amount,t.idempotency_key AS key,
    e.event_type AS event FROM xp_transactions t JOIN activity_events e ON e.id=t.activity_event_id
    JOIN xp_rules r ON r.id=t.xp_rule_id AND r.award_type=t.transaction_type
    WHERE t.user_id=$1 AND t.module_id=$2 ORDER BY t.id`,[first.id,id]);
  for (const key of ['off','bad','missing','unpriced','zero','inactive','ineligible']) {
    await submit(key);
  }
  await submit('extra',0,first,200,0);
  const draft = (await request(path+'/worksheet',{status:'draft',responseText:'Sample draft'})).detail;
  expect(await ledger()).toEqual([]);
  expect(draft.completion.currentStreakWeeks).toBe(1);
  await rows(`CREATE SEQUENCE bonus_failure;
    CREATE FUNCTION sample_bonus_abort() RETURNS trigger LANGUAGE plpgsql AS $$
    BEGIN
      IF nextval('bonus_failure') IN (1,3) THEN RAISE EXCEPTION 'Sample Private'; END IF;
      RETURN NEW;
    END $$;
    CREATE TRIGGER sample_bonus_fail BEFORE INSERT ON xp_transactions FOR EACH ROW
      WHEN (NEW.module_id=${id} AND NEW.transaction_type='bonus') EXECUTE FUNCTION sample_bonus_abort()`);
  await submit('extra',0,first,500,1,2);
  expect((await request(path)).detail).toEqual(draft);
  const race = async (send,amount) => {
    const responses = await Promise.all([send(0),send(1)]);
    expect(responses.map(r=>r.granted.bonusXp).sort((a,b)=>a-b)).toEqual([0,amount]);
    expect((await send(1)).granted).toEqual({baseXp:0,bonusXp:0});
  };
  await race(i=>submit('extra',i,first,200,1,2),7);
  const after = (await request(path)).detail;
  const current = (await request('employee/home-dashboard')).dashboard.continueLearning.find(r=>r.moduleId===id);
  expect([current.completedStagesCount,current.requiredStagesCount]).toEqual([0,1]);
  expect([after.completion.completed,after.completion.awardedXp,after.completion.bonusXp]).toEqual([false,0,7]);
  const sheet = {status:'submitted',responseText:'Sample worksheet',previousUpdatedAt:draft.worksheet.updatedAt};
  await request(path+'/worksheet',sheet,0,first,500);
  expect((await request(path)).detail).toEqual(after);
  await race(i=>request(path+'/worksheet',sheet,i),11);
  expect((await submit('core')).granted).toEqual({baseXp:50,bonusXp:0});
  expect((await submit('core')).granted).toEqual({baseXp:0,bonusXp:0});
  const scope = 'user:'+first.id+':module:'+id;
  expect(await ledger()).toEqual([
    {kind:'bonus',amount:7,key:'bonus_xp:'+scope+':activity:extra',event:'stage_completed'},
    {kind:'bonus',amount:11,key:'bonus_xp:'+scope+':worksheet',event:'worksheet_submitted'},
    {kind:'base',amount:50,key:'base_xp:'+scope,event:'stage_completed'},
  ]);
  const summary = (await request('employee/learning-summary')).summary;
  expect(summary.totalXp).toBe(68);
  expect((await request('employee/home-dashboard')).dashboard.gamification.totalXp).toBe(68);
  expect((await request('admin/users/'+first.id+'/learning-summary',undefined,0,academy)).summary).toEqual(summary);
  const record = (await request('employee/my-learning')).myLearning.records.find(r=>r.moduleId===id);
  expect([record.awardedXp,record.bonusXp]).toEqual([50,18]);
  expect([record.completedStagesCount,record.requiredStagesCount]).toEqual([1,1]);
  expect(await rows("SELECT id FROM notifications WHERE user_id=$1 AND title LIKE 'Streak Milestone%'",[first.id])).toEqual([]);
  await enroll(second);
  expect((await submit('extra',0,second)).granted.bonusXp).toBe(7);
  for (const requirement of ['required','none']) {
    const other = await fixture(requirement,requirement);
    await other.enroll(second);
    expect((await other.submit('extra',0,second)).granted.bonusXp).toBe(7);
    const result = await request(other.path+'/worksheet',{status:'submitted',responseText:'Sample'},0,second,
      requirement==='none'?400:200);
    if (requirement==='required') expect(result.granted.bonusXp).toBe(0);
    expect((await other.submit('core',0,second)).granted).toEqual({baseXp:50,bonusXp:0});
  }
}
