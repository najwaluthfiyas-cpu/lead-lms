import { expect } from 'bun:test';

export function reportChecks({rows,origin,author,user,create}) {
  const endpoint = 'admin/reports';
  const send = async (actor,path,body,status=200) => {
    const response = await fetch(origin+'/api/'+path,{method:body?'POST':'GET',
      headers:{Authorization:'Bearer '+actor.uid,'Content-Type':'application/json'},body:JSON.stringify(body)});
    expect([path,response.status]).toEqual([path,status]);
    const text = await response.text();
    expect(text).not.toMatch(/correctIndex|answers|@example.invalid|verifier|explanation/);
    if (path.startsWith('learning/') && actor===user) expect(text).toContain('Sample worksheet');
    else if (!path.endsWith('worksheet')) expect(text).not.toContain('Sample worksheet');
    return response.headers.get('content-type').startsWith('text/csv') ? text : JSON.parse(text);
  };
  const route = 'learning-evaluation';
  async function pending(moduleId) {
    const {rows} = await send(author,endpoint,{route,filters:{moduleId}});
    const r = rows.find(r=>r.userId===user.id);
    expect([r.best,r.status,r.base,r.bonus,r.total]).toEqual([80,'in_progress',0,18,18]);
  }
  async function finished(moduleId) {
    const department = '+Sample North';
    const filters = { moduleId,department };
    const input = {route,filters};
    const other = await create('b','employee');
    const waiting = await create('c','employee');
    const lead = await create('t','employee');
    const second = await create('other','learning_academy');
    await rows('UPDATE users SET department=$1 WHERE id=ANY($2)',[department,[user.id,other.id,waiting.id]]);
    await rows("UPDATE users SET full_name='=Sample employee' WHERE id=$1",[user.id]);
    await rows("UPDATE users SET department='Sample South' WHERE id=$1",[lead.id]);
    await rows('INSERT INTO supervisor_members(supervisor_id,member_id) VALUES($1,$2)',[lead.id,user.id]);
    const path = 'learning/modules/'+moduleId+'/';
    await send(other,path+'enroll',{});
    const answers = Object.fromEntries([1,0,0,1,1].map((n,i)=>['check-'+i,n]));
    await send(other,path+'evaluation/attempt',{answers});
    await send(user,path+'evaluation/attempt',{answers});
    const review = {userId:user.id,filters};
    const view = await send(author,endpoint,input);
    const [r,o,w] = view.rows;
    expect(view.rows.length).toBe(3);
    expect([r.status,o.status,w.status]).toEqual(['completed','in_progress','not_started']);
    expect(r.attempts.map(a=>a.score)).toEqual([60,80,0]);
    expect([r.best,r.base,r.bonus,r.total,o.best,w.best]).toEqual([80,100,18,118,0,null]);
    expect(view.weekly.map(w=>w.active)).toEqual([1]);
    const [m] = view.summaries;
    expect(m.questions.map(q=>q.incorrect)).toEqual([4,3,2,2,2]);
    expect(m.questions.every(q=>q.attempts===4)).toBe(true);
    for (const [name,expected] of [[route,[1,2,50]],['activity-monitoring',[2,3,67]],['learning-analytics',[1,2,50]]]) {
      const report = await send(author,endpoint,{route:name,filters});
      const [metric] = report.summaries;
      expect([metric.count,metric.total,metric.rate]).toEqual(expected);
      expect(metric.stopped).toEqual([{stage:'Check your understanding',count:1}]);
      const csv = await send(author,endpoint+'/export',{route:name,filters,version:report.version});
      expect(csv).toContain('"\'=Sample employee"');
      expect(csv).toContain('"\'+Sample North"');
      expect(csv).toContain('"100","18","118"');
      expect(csv).toContain(expected.map(n=>'"'+n+'"').join(','));
    }
    const exports = await rows("SELECT after_state FROM audit_logs WHERE action='report.exported' AND actor_user_id=$1",[author.id]);
    expect(exports.length).toBe(3);
    expect(JSON.stringify(exports)).not.toMatch(/Sample North|Sample employee/);
    expect((await send(author,endpoint+'/worksheet',review)).response).toBe('Sample worksheet');
    await send(author,endpoint+'/worksheet',{...review,userId:waiting.id},403);
    for (const actor of [lead,second,waiting]) {
      await send(actor,endpoint,input,403);
      await send(actor,endpoint+'/worksheet',review,403);
      await send(actor,endpoint+'/export',{...input,version:view.version},403);
    }
    const member = id=>'employee/team/'+id+'/report';
    const team = await send(lead,member(user.id));
    expect(team.modules.find(m=>m.moduleId===moduleId).status).toBe('completed');
    expect(JSON.stringify(team)).not.toMatch(/best|attempt|worksheet|department|bonus|userId/i);
    await send(lead,member(other.id),undefined,403);
    await rows('UPDATE supervisor_members SET active=false WHERE supervisor_id=$1',[lead.id]);
    await send(lead,member(user.id),undefined,403);
    expect((await send(author,endpoint,{route,filters:{moduleId,department:'Sample South'}})).rows.length).toBe(1);
    expect((await send(author,endpoint,{route,filters:{moduleId,from:'2099-01-01'}})).rows).toEqual([]);
    await send(author,endpoint,{route,filters:{from:'2027-01-02',through:'2027-01-01'}},400);
    const day = r.attempts[0].at.slice(0,10);
    expect((await send(author,endpoint,{route,filters:{...filters,from:day,through:day}})).rows).toEqual(view.rows);
    await rows("UPDATE users SET department='Sample South' WHERE id=$1",[waiting.id]);
    await send(author,endpoint+'/export',{...input,version:view.version},409);
    expect((await rows("SELECT id FROM audit_logs WHERE action='report.exported' AND actor_user_id=$1",[author.id])).length).toBe(3);
  }
  return {pending,finished};
}
