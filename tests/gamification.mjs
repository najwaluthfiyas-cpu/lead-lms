import { expect } from 'bun:test';
import { weeklyStreak } from '../src/shared/streak.ts';

const thresholds = [0,100,500,1000,1750,2500];
const titles = ['New Learner','Explorer','Active Learner','Dedicated Learner','Learning Enthusiast','Lifelong Learner'];

export async function checkSeed(client) {
  const { rows } = await client.query('SELECT * FROM levels ORDER BY level_number');
  expect(rows.map(r => [r.level_number,r.title,r.min_xp,r.max_xp,r.is_configured,r.is_active]))
    .toEqual(titles.map((title,i) => [i+1,title,thresholds[i],i===5 ? null : thresholds[i+1]-1,true,true]));
}

export async function checkCalendarAndLevels(pool) {
  const { getUserLearningSummaryByUserId: summary, getEmployeeHomeDashboardData: home } = await import('../src/db/repository.ts');
  const { eligibleBaseRules } = await import('../src/db/metrics.ts');
  const base = {learningTier:'standard',isActive:true,isEligible:true,awardType:'base',xpAmount:100,id:1};
  expect(eligibleBaseRules([{...base,isEligible:false},{...base,awardType:'bonus'},{...base,isActive:false}]).size).toBe(0);
  const { registryList } = await import('../src/db/registry.ts');
  const { rows:[{id}] } = await pool.query(`INSERT INTO users(uid,email,full_name)
    VALUES('sample25','sample25@example.invalid','Sample Calendar') RETURNING id`);
  await pool.query(`INSERT INTO employee_registry(employee_code,full_name,email,user_id)
    VALUES ('EX25','Sample Calendar','sample25@example.invalid',$1)`,[id]);
  const sunday = new Date('2027-01-03T16:59:00Z');
  const monday = new Date('2027-01-03T17:01:00Z');
  const events = [];
  const add = (time, type='stage_completed', metadata={}) => pool.query(`
    INSERT INTO activity_events(user_id,event_type,activity_key,is_qualifying_for_streak,metadata,occurred_at)
    VALUES ($1,$2,'sample',true,$3,$4)`,[id,type,metadata,time]);
  // Preserve old rows with an incorrect flag, even when excluding them on read.
  await add(monday,'evaluation_attempted',{passed:false});
  for (const other of ['login','click','discovery','social','ai','notification']) await add(monday,other);
  expect((await summary(id,monday)).streak.currentStreakWeeks).toBe(0);
  for (const time of [sunday,monday]) {
    await add(time);
    events.push(time);
    const streak = (await summary(id,monday)).streak;
    expect(streak.recentWeeks.at(-1).activities).toBe(events.length-1);
    expect(streak).toEqual(weeklyStreak(events,monday,8));
    expect((await home(id,monday)).gamification.streak).toEqual(streak);
  }
  const gap = (await summary(id,new Date('2027-01-17T17:00:00Z'))).streak;
  expect([gap.currentStreakWeeks,gap.longestStreakWeeks,gap.totalActiveWeeks]).toEqual([0,2,2]);
  expect((await pool.query('SELECT count(*)::int AS n FROM activity_events WHERE user_id=$1 AND is_qualifying_for_streak',[id])).rows[0].n).toBe(9);
  let last = 0;
  for (const xp of [0,99,100,499,500,999,1000,1749,1750,2499,2500]) {
    if (xp) await pool.query(`INSERT INTO xp_transactions(user_id,xp_rule_id,transaction_type,xp_delta,idempotency_key,reason)
      SELECT $1,id,'adjustment',$2,$3,'Sample boundary' FROM xp_rules ORDER BY id LIMIT 1`,[id,xp-last,'sample-'+xp]);
    last = xp;
    const result = await summary(id,monday);
    const current = thresholds.findLastIndex(min => min <= xp);
    expect([result.totalXp,result.level.current.title,result.level.next?.title]).toEqual([xp,titles[current],titles[current+1]]);
    expect((await home(id,monday)).gamification.level).toEqual(result.level);
    expect((await registryList()).registry.find(r=>r.employeeCode==='EX25').totalXp).toBe(xp);
  }
}

export async function checkScores(client, origins) {
  const query = async (sql,args) => (await client.query(sql,args)).rows;
  const [user] = await query(`INSERT INTO users(uid,email,full_name)
    VALUES ('sample23score','sample23score@example.invalid','Sample Score') RETURNING id`);
  await query("INSERT INTO user_roles(user_id,role_id) SELECT $1,id FROM roles WHERE code='employee'",[user.id]);
  const request = async (path,body,worker=0,status=200) => {
    const response = await fetch(origins[worker]+'/api/'+path,{
      headers:{Authorization:'Bearer sample23score','Content-Type':'application/json'},
      method:body ? 'POST':'GET',body:JSON.stringify(body),
    });
    const text = await response.text();
    expect([path,response.status]).toEqual([path,status]);
    expect(text).not.toMatch(/correctIndex|Sample Private|example.invalid|"answers"/);
    return JSON.parse(text);
  };
  const questions = Array.from({length:4},(_,i)=>({id:'q'+i,prompt:'Sample question',options:['A','B'],correctIndex:1}));
  for (const [tier,xp] of [['light',50],['standard',100],['extended',150]]) {
    const [{id}] = await query(`INSERT INTO learning_modules
      (code,title,learning_tier,status,requires_mandatory_evaluation,evaluation_passing_score)
      VALUES ($1,'Sample score',$2,'published',true,75) RETURNING id`,['S25-'+tier,tier]);
    await query(`INSERT INTO learning_stages(module_id,stage_key,title,stage_type,activity_config)
      VALUES ($1,'test','Sample quiz','evaluation',$2)`,[id,{questions}]);
    const path = 'learning/modules/'+id;
    const attempt = (correct,worker=0,status=200) => request(path+'/evaluation/attempt',
      {answers:Object.fromEntries(questions.map((q,i)=>[q.id,Number(i<correct)]))},worker,status);
    await request(path+'/enroll',{});
    const failed = (await attempt(2)).result;
    expect([failed.attempt.passed,failed.completion.awardedXp,failed.passingScore]).toEqual([false,0,75]);
    const flags = async () => (await query("SELECT is_qualifying_for_streak AS ok FROM activity_events WHERE module_id=$1 AND event_type='evaluation_attempted' ORDER BY id",[id])).map(r=>r.ok);
    expect(await flags()).toEqual([false]);
    if (tier==='light') {
      expect((await request('employee/learning-summary')).summary.streak.currentStreakWeeks).toBe(0);
      await query(`CREATE SEQUENCE sample25_failure;
        CREATE FUNCTION sample25_abort() RETURNS trigger LANGUAGE plpgsql AS $$
        BEGIN
          IF nextval('sample25_failure')=1 THEN RAISE EXCEPTION 'Sample Private'; END IF;
          RETURN NEW;
        END $$;
        CREATE TRIGGER sample25_fail_once BEFORE INSERT ON xp_transactions FOR EACH ROW
          WHEN (NEW.module_id=${id}) EXECUTE FUNCTION sample25_abort()`);
      const before = await request(path);
      await attempt(3,0,500);
      expect(await request(path)).toEqual(before);
      expect(await flags()).toEqual([false]);
      expect(await query('SELECT id FROM completion_records WHERE module_id=$1',[id])).toHaveLength(0);
      expect(await query('SELECT id FROM xp_transactions WHERE module_id=$1',[id])).toHaveLength(0);
    }
    const pair = await Promise.all([attempt(3),attempt(3,1)]);
    expect(pair.map(r=>r.granted.baseXp).sort((a,b)=>a-b)).toEqual([0,xp]);
    for (const {result} of pair) expect([result.attempt.scorePercent,result.attempt.passed,result.completion.awardedXp]).toEqual([75,true,xp]);
    await attempt(4);
    await attempt(1);
    const detail = (await request(path)).detail;
    expect([detail.latestEvaluationAttempt.scorePercent,detail.bestEvaluationScore,detail.progress.evaluationPassed]).toEqual([25,100,true]);
    const record = (await request('employee/my-learning')).myLearning.records.find(r=>r.moduleId===id);
    expect([record.bestEvaluationScore,record.evaluationAttemptsCount,record.awardedXp]).toEqual([100,5,xp]);
    expect(await flags()).toEqual([false,true,true,true,false]);
    expect(await query('SELECT score_percent FROM evaluation_attempts WHERE module_id=$1 ORDER BY id',[id]))
      .toEqual([50,75,75,100,25].map(score_percent=>({score_percent})));
    expect(await query('SELECT id FROM completion_records WHERE module_id=$1',[id])).toHaveLength(1);
    expect(await query('SELECT xp_delta,transaction_type,idempotency_key FROM xp_transactions WHERE module_id=$1',[id]))
      .toEqual([{xp_delta:xp,transaction_type:'base',idempotency_key:'base_xp:user:'+user.id+':module:'+id}]);
  }
  const dashboard = (await request('employee/home-dashboard')).dashboard;
  expect(dashboard.gamification.totalXp).toBe(300);
  expect(dashboard.gamification.streak.recentWeeks.at(-1).activities).toBe(9);
  expect(await query("SELECT id FROM xp_transactions WHERE transaction_type='bonus'")).toHaveLength(0);
}
