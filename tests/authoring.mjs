import { expect } from 'bun:test';

export async function checkAuthoring(client, origins) {
  const rows = async (sql, args) => (await client.query(sql, args)).rows;
  const prefix = 'sample23editor'+Date.now();
  async function account(key, role='employee') {
    const uid = prefix+key;
    const [{id}] = await rows('INSERT INTO users(uid,email,full_name) VALUES ($1,$2,$3) RETURNING id',
      [uid,uid+'@example.invalid','Sample editor']);
    await rows('INSERT INTO user_roles(user_id,role_id) SELECT $1,id FROM roles WHERE code=$2',[id,role]);
    return {id,uid};
  }
  const a = await account('a','learning_academy'), b = await account('b','learning_academy');
  const e = await account('e'), f = await account('f'), sys = await account('s','system_admin');
  const request = async (user, path, method='GET', body, expected=200) => {
    const response = await fetch(origins[+(user===b)]+'/api/'+path,{
      headers:{Authorization:'Bearer '+user.uid,'Content-Type':'application/json'},method,body:JSON.stringify(body),
    });
    const data = await response.json();
    if (expected) expect([path,response.status,data.error]).toEqual([path,expected,expected>=400 ? expect.any(String):undefined]);
    if (user===e || user===f || user===sys) expect(JSON.stringify(data)).not.toMatch(/correctIndex|explanation|criterion|private-key/);
    return {...data,http:response.status};
  };
  const [{id:categoryId}] = await rows('SELECT id FROM module_categories LIMIT 1');
  const stages = ['content','activity','worksheet','evaluation','feedback'].map((stageType,sortOrder)=>({
    stageKey:'key-'+sortOrder, sortOrder, title:'Sample '+stageType, stageType,
    isRequired:![1,2].includes(sortOrder), estimatedMinutes:5, contentBody:'Sample text',activityConfig:{},
  }));
  stages[0].blocks = [{type:'text',text:'Sample',style:'bold'},{type:'video',text:'Sample video',url:'https://example.invalid/sample.mp4'},
    {type:'document',text:'Sample PDF',url:'https://example.invalid/sample.pdf'},
    {type:'callout',text:'Sample note'},{type:'image',text:'Sample image',url:'https://example.invalid/sample.png'}];
  stages[1].blocks = [{type:'activity',text:'Sample reflection'}];
  stages[1].activityConfig = {activityType:'reflection',prompt:'Sample reflection',
    bonus:{enabled:true,criterion:'stage_completed',amount:7}};
  stages[2].activityConfig = {bonus:{enabled:true,criterion:'worksheet_submitted',amount:11}};
  stages[3].activityConfig.questions = Array.from({length:5},(_,i)=>({
    id:'q'+i,prompt:'Sample '+i,options:['A','B'],correctIndex:1,explanation:'private-key',
  }));
  const form = {code:'S26-'+a.id,rights:{source:'Sample author',usage:'Original Sample exercise',confirmed:true,download:false},title:'Sample module',categoryId,learningTier:'light',competencyLevel:'L1',
    navigationMode:'guided_flexible',worksheetRequirement:'optional',worksheetPrompt:'Sample worksheet',
    learningObjectives:['Sample objective'],requiresMandatoryEvaluation:true,evaluationPassingScore:70,
    feedbackIsMandatory:true,stages};
  const admin = 'admin/modules';
  for (const user of [sys,e]) await request(user,admin,'POST',form,403);
  for (const url of ['javascript:alert(1)','https://example.invalid.evil.com/sample.pdf','https://user@example.invalid/sample.pdf']) {
    const bad = structuredClone(form);
    bad.stages[0].blocks[2].url = url;
    await request(a,admin,'POST',bad,400);
  }
  await request(a,admin,'POST',{...form,title:'<script>alert(1)</script>'},400);
  for (const amount of [0,-1,1.5,null]) {
    const bad = structuredClone(form);
    bad.stages[1].activityConfig.bonus.amount = amount;
    await request(a,admin,'POST',bad,400);
  }
  const draft = (await request(a,admin,'POST',{...form,learningObjectives:[]},201)).module;
  const path = admin+'/'+draft.id;
  const publicPath = 'learning/modules/'+draft.id;
  const status = (revision,status,expected=200,extra={}) =>
    request(a,path+'/status','POST',{status,revision,...extra},expected);
  const review = (revision,expected) => status(revision,'reviewed',expected,
    {accuracy:true,relevance:true,rights:true,sampleOnly:true});
  await request(e,publicPath,'GET',undefined,404);
  await review(draft.revision,400);
  await status(draft.revision,'published',400);
  let current = draft;
  for (const change of [
    t=>{t.stages[0].isRequired=false;t.stages[3].isRequired=false;t.requiresMandatoryEvaluation=false;
      t.stages[4].isRequired=false;t.feedbackIsMandatory=false},
    t=>{t.stages[3].activityConfig.questions=[]}, t=>{t.stages[3].activityConfig.questions[0].options=['A',' a ']},
    t=>{t.stages.splice(3,1)}, t=>{t.stages.pop()}, t=>{t.stages.splice(2,1)}, t=>{delete t.rights},
  ]) {
    const incomplete = structuredClone(form);
    change(incomplete);
    current = (await request(a,path,'PATCH',{...incomplete,revision:current.revision})).module;
    await review(current.revision,400);
    await status(current.revision,'published',400);
  }
  const changes = await Promise.all([a,b].map(user=>request(user,path,'PATCH',{...form,revision:current.revision},0)));
  expect(changes.map(c=>c.http).sort()).toEqual([200,409]);
  const saved = (await request(a,path)).module;
  await status(saved.revision,'reviewed',400);
  await status(saved.revision,'published',400);
  await review(saved.revision);
  for (const user of [sys,e,b]) {
    await request(user,path+'/status','POST',{revision:saved.revision,status:'published'},user===b?400:403);
  }
  await status(saved.revision,'published');
  const detail = (await request(e,publicPath)).detail;
  expect(detail.module.feedbackIsMandatory).toBe(true);
  expect(detail.stages[0].blocks).toEqual(stages[0].blocks);
  expect(detail.stages[3].activityConfig.questions).toHaveLength(5);
  const live = (await request(a,path)).module;
  expect(live.rights).toEqual(form.rights);
  expect(live.stages[3].activityConfig.questions[0].explanation).toBe('private-key');
  expect(live.stages[3].activityConfig.questions[0].correctIndex).toBe(1);
  expect((await rows('SELECT * FROM module_progress WHERE module_id=$1',[draft.id]))).toEqual([]);
  const input = {...form,revision:live.revision,stages:live.stages};
  for (const change of [
    t=>{t.stages[1].stageKey='renamed'}, t=>{t.stages.splice(1,1)},
    t=>{t.stages[1].isRequired=true}, t=>{t.worksheetRequirement='none'},
    t=>{t.stages[2].activityConfig.bonus.criterion='stage_completed'},
    t=>{t.rights={...t.rights,confirmed:false,download:true}},
    t=>{t.stages[0].blocks[0].text='<script>test()</script>'},
  ]) {
    const bad = structuredClone(input);
    change(bad);
    expect([400,409]).toContain((await request(a,path,'PATCH',bad,0)).http);
  }
  const edit = async patch=>(await request(b,path,'PATCH',{...input,...patch})).module;
  const uncertain = await edit({rights:{...form.rights,confirmed:false}});
  await review(uncertain.revision,400);
  await status(uncertain.revision,'published',400);
  const unapproved = await edit({revision:uncertain.revision,rights:{...form.rights,usage:''}});
  await review(unapproved.revision,400);
  const replacement = structuredClone(input);
  replacement.stages[1].activityConfig.bonus.amount=19;
  replacement.stages[2].activityConfig={};
  replacement.stages[4].isRequired=false;
  replacement.feedbackIsMandatory=false;
  replacement.stages.reverse();
  replacement.rights.download=true;
  replacement.revision=unapproved.revision;
  const pending = await edit(replacement);
  await review(pending.revision);
  const next = await edit({...replacement,revision:pending.revision});
  await status(next.revision,'published',400);
  await status(pending.revision,'published',409);
  expect((await request(e,publicPath)).detail).toEqual(detail);
  const learn = (user,suffix,body,method='POST')=>request(user,publicPath+suffix,method,body);
  const activity = (user,n=1)=>learn(user,'/stages/key-1/complete',{attemptNumber:n,activityResponse:{response:'Sample'}});
  const sheet = user=>learn(user,'/worksheet',{responseText:'Sample answer',status:'submitted'},'PUT');
  const finish = async user=>{
    await learn(user,'/stages/key-0/complete',{});
    return learn(user,'/evaluation/attempt',{answers:{q0:1,q1:1,q2:1,q3:1,q4:1}});
  };
  await learn(e,'/enroll',{});
  const material = publicPath+'/stages/key-0/material';
  const firstEdition = (await request(e,publicPath)).detail.stages[0].material.edition;
  const file = (user,edition,expected,action='download')=>request(user,material,'POST',{edition,action},expected);
  await file(f,firstEdition,404);
  await file(sys,firstEdition,403);
  await file(e,firstEdition,403);
  expect((await file(e,firstEdition,200,'preview')).contentBody).toContain('Sample');
  expect((await activity(e)).granted.bonusXp).toBe(7);
  expect((await sheet(e)).granted.bonusXp).toBe(11);
  expect((await finish(e)).granted.baseXp).toBe(0);
  const completed = (await learn(e,'/feedback',{rating:4},'PUT')).detail;
  expect(completed.completion.awardedXp).toBe(50);
  const history = async ()=>{
    const snapshot = [];
    for (const table of ['evaluation_attempts','activity_responses','worksheet_submissions',
      'module_progress','completion_records','xp_transactions','module_feedback']) {
      snapshot.push(await rows('SELECT * FROM '+table+' WHERE module_id=$1 AND user_id=$2 ORDER BY id',[draft.id,e.id]));
    }
    snapshot.push(await rows(`SELECT l.* FROM learning_positions l JOIN module_progress p ON p.id=l.progress_id
      WHERE p.module_id=$1 AND p.user_id=$2`,[draft.id,e.id]));
    return snapshot;
  };
  const before = await history();
  const catalog = await request(e,'learning/modules');
  expect(catalog.modules.find(m=>m.id===draft.id).feedbackIsMandatory).toBe(true);
  await review(next.revision);
  await rows(`CREATE SEQUENCE abort_edition_${draft.id};
    CREATE FUNCTION fail_edition_${draft.id}() RETURNS trigger LANGUAGE plpgsql AS $$
    BEGIN IF nextval('abort_edition_${draft.id}')=1 THEN RAISE EXCEPTION 'Sample Private'; END IF;
    RETURN NEW; END $$;
    CREATE TRIGGER reject_edition_${draft.id} BEFORE INSERT ON module_editions FOR EACH ROW
      WHEN (NEW.module_id=${draft.id}) EXECUTE FUNCTION fail_edition_${draft.id}()`);
  await status(next.revision,'published',500);
  expect((await request(a,path)).module.stages).toEqual(next.stages);
  expect((await request(e,publicPath)).detail).toEqual(completed);
  await status(next.revision,'published');
  expect(await history()).toEqual(before);
  const updated = (await request(e,publicPath)).detail;
  await file(e,firstEdition,404);
  expect((await file(e,updated.stages.find(s=>s.stageKey==="key-0").material.edition,200)).filename).toMatch(/txt$/);
  expect(updated.progress).toEqual(completed.progress);
  expect(updated.bestEvaluationScore).toBe(100);
  expect(updated.module.feedbackIsMandatory).toBe(false);
  expect(updated.stages.map(s=>s.id)).toEqual(detail.stages.map(s=>s.id).reverse());
  expect((await activity(e,2)).granted.bonusXp).toBe(0);
  expect((await sheet(e)).granted.bonusXp).toBe(0);
  await rows("UPDATE user_roles SET role_id=(SELECT id FROM roles WHERE code='employee') WHERE user_id=$1",[a.id]);
  await request(a,path,'GET',undefined,403);
  await learn(f,'/enroll',{});
  expect((await activity(f)).granted.bonusXp).toBe(19);
  expect((await sheet(f)).granted.bonusXp).toBe(0);
  expect((await finish(f)).granted.baseXp).toBe(50);
  const versions = await rows('SELECT snapshot FROM module_editions WHERE module_id=$1 ORDER BY revision',[draft.id]);
  expect(versions.map(v=>v.snapshot.rights.download)).toEqual([false,true]);
  const audit = await rows(`SELECT * FROM audit_logs WHERE action='learning_module.published'
    AND resource_id=$1 ORDER BY id`,[String(draft.id)]);
  expect(audit).toHaveLength(2);
  expect(audit[1].actor_user_id).toBe(a.id);
  expect(audit[1].created_at).toBeTruthy();
  expect(audit[1].before_state.published).toEqual({'activity:key-1':7,worksheet:11});
  expect(audit[1].after_state.published).toEqual({'activity:key-1':19});

  // A submitted worksheet without bonus is not a new submission when re-enabled.
  const republish = async patch=>{
    const prior = (await request(b,path)).module;
    const stages = prior.stages;
    patch(stages);
    const {revision} = await edit({revision:prior.revision,stages,feedbackIsMandatory:true,
      worksheetRequirement:stages.find(s=>s.stageType==='worksheet').isRequired?'required':'optional'});
    await request(b,path+'/status','POST',{status:'reviewed',revision,accuracy:true,relevance:true,rights:true,sampleOnly:true});
    await request(b,path+'/status','POST',{status:'published',revision});
  };
  await republish(stages=>{
    stages[0].isRequired=true;
    stages[2].activityConfig={bonus:{enabled:true,criterion:'worksheet_submitted',amount:17}};
  });
  const repeated = await learn(f,'/worksheet',{responseText:'Revised Sample answer',status:'submitted',
    previousUpdatedAt:(await request(f,publicPath)).detail.worksheet.updatedAt},'PUT');
  expect(repeated.granted).toEqual({baseXp:0,bonusXp:0});
  expect(repeated.detail.progress.progressPercent).toBe(100);
  expect(repeated.detail.completion.remainingRequirements).toEqual([]);
  await republish(stages=>{
    stages[2].isRequired=true;
    stages[2].activityConfig={};
    stages[3].isRequired=true;
    delete stages[3].activityConfig.bonus;
  });
  const g = await account('g');
  await learn(g,'/enroll',{});
  expect((await activity(g)).granted.bonusXp).toBe(0);
  expect((await finish(g)).granted.baseXp).toBe(0);
  expect((await learn(g,'/feedback',{rating:5},'PUT')).detail.completion.completed).toBe(false);
  expect((await sheet(g)).granted).toEqual({baseXp:50,bonusXp:0});
  expect((await request(f,publicPath)).detail.completion.awardedXp).toBe(50);
  const [{id:oldId}] = await rows(`INSERT INTO learning_modules(code,title,learning_tier,status)
    VALUES($1,'Sample legacy','light','published') RETURNING id`,['old-'+a.id]);
  const oldText='Sample <strong>legacy</strong>';
  await rows(`INSERT INTO learning_stages(module_id,stage_key,stage_type,title,content_body)
    VALUES($1,'old','content','Sample legacy',$2)`,[oldId,oldText]);
  const old = (await request(b,admin+'/'+oldId)).module;
  expect(old.rights).toBeUndefined();
  expect(old.stages[0].blocks).toEqual([{type:'text',text:oldText}]);
  expect((await request(g,'learning/modules/'+oldId)).detail.stages[0].blocks).toEqual(old.stages[0].blocks);
  await request(b,admin+'/'+oldId+'/status','POST',{status:'published',revision:0},400);
  await learn(g,'/feedback',{rating:4},'PUT');
  const legacyPath='learning/modules/'+oldId;
  await request(g,legacyPath+'/enroll','POST',{});
  for (const action of ['preview','download']) {
    await request(g,legacyPath+'/stages/old/material','POST',{action,edition:1},404);
  }
  await request(g,legacyPath+'/feedback','PUT',{rating:4},400);
}
