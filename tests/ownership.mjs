import { expect } from 'bun:test';

export async function checkOwnership({ call, query, ids }) {
  // C and B are separate employees. Only B is assigned to the two test supervisors T and V.
  const b = ids.B;
  const add = async (sql, params=[b]) => (await query(sql+' RETURNING id',params))[0].id;
  const privateText = 'Sample Private';
  const conversation = await add("INSERT INTO ai_conversations(user_id,mode,title) VALUES($1,'advisor','Sample Private')");
  await add("INSERT INTO ai_messages(conversation_id,role,content) VALUES($1,'user','Sample Private')",[conversation]);
  const notice = await add("INSERT INTO notifications(user_id,title,body,category) VALUES($1,'Sample','Sample Private','learning')");
  const interest = await add("INSERT INTO user_learning_interests(user_id,interest_type,topic,label) VALUES($1,'topic','sample','Sample Private')");
  const hidden = await add("INSERT INTO community_posts(author_user_id,post_type,body,status) VALUES($1,'discussion','Sample Private','hidden')");
  const comment = await add("INSERT INTO community_comments(post_id,author_user_id,body) VALUES($1,$2,'Sample Private')",[hidden,b]);
  const shared = await add("INSERT INTO community_posts(author_user_id,post_type,body) VALUES($1,'discussion','Sample shared')");
  const lesson = await add("INSERT INTO learning_modules(code,title,learning_tier,status) VALUES('S23','Sample module','light','published')",[]);
  await add("INSERT INTO module_progress(user_id,module_id,status,progress_percent) VALUES($1,$2,'in_progress',40)",[b,lesson]);
  const resource = await add(`INSERT INTO knowledge_resources(title,description,category_id,resource_type_id,content_format,author_source,status)
    SELECT 'Sample','Sample content',min(c.id),min(t.id),'article','Sample','published'
    FROM module_categories c CROSS JOIN knowledge_resource_types t`,[]);
  await add("INSERT INTO knowledge_bookmarks(user_id,resource_id) VALUES($1,$2)",[b,resource]);
  await add("INSERT INTO community_saved_posts(user_id,post_id) VALUES($1,$2)",[b,shared]);
  await add("INSERT INTO community_reactions(user_id,post_id,reaction_type) VALUES($1,$2,'like')",[b,shared]);
  const snapshot = async () => {
    const result = [];
    for (const table of ['users','user_roles','ai_conversations','ai_messages','notifications',
    'user_learning_interests','community_posts','community_comments','community_reactions','community_saved_posts',
    'module_progress','knowledge_bookmarks','supervisor_members']) {
      result.push(await query('SELECT * FROM '+table+' ORDER BY 1,2'));
    }
    return result;
  };
  const before = await snapshot();
  const chat = '/api/ai/conversations/'+conversation;
  const posts = '/api/community/posts/';
  const learning = '/api/learning/modules/'+lesson;
  const admin = '/api/admin/users/'+b;
  expect((await call('B',chat)).text).toContain(privateText);
  expect((await call('B','/api/employee/notifications')).text).toContain(privateText);
  expect((await call('B',learning)).data.detail.progress.progressPercent).toBe(40);
  expect((await call('T','/api/employee/team?memberId='+ids.C)).data.members.map(x=>x.id)).toEqual([b]);
  expect((await call('E','/api/employee/team?supervisorId='+ids.T)).status).toBe(403);
  expect((await call('A',admin+'/learning-summary')).status).toBe(200);
  for (const role of ['C','V']) {
    for (const path of ['/api/ai/conversations','/api/employee/notifications','/api/employee/learning-interests',
      '/api/community/posts','/api/employee/knowledge-personal']) {
      const r = await call(role,path+'?userId='+b);
      expect(r.status).toBe(200);
      expect(r.text).not.toContain(privateText);
    }
    for (const [path,method,body] of [[chat,'GET'],[chat,'DELETE'],[chat+'/messages','POST',{content:privateText}],
      ['/api/ai/advisor','POST',{conversationId:conversation}],
      ['/api/employee/notifications/'+notice+'/read','POST'],[posts+hidden,'GET'],
      [posts+hidden+'/comments','POST',{body:privateText}],[posts+hidden+'/share','POST'],
      [posts+hidden+'/reaction','PUT'],[posts+hidden+'/reaction','DELETE'],[posts+hidden+'/save','POST'],[posts+hidden+'/save','DELETE'],
      ['/api/community/reports','POST',{targetType:'comment',targetId:comment,reason:privateText}],
      [posts+shared,'PATCH',{body:privateText}],[posts+shared,'DELETE']]) {
      const r = await call(role,path,method,body);
      expect([path,method,r.status]).toEqual([path,method,404]);
    }
    expect((await call(role,posts+shared)).text).toContain('Sample shared');
    for (const path of [posts+shared+'/save',posts+shared+'/reaction','/api/knowledge/resources/'+resource+'/bookmark']) {
      expect((await call(role,path+'?userId='+b,'DELETE')).status).toBe(200);
    }
    expect((await call(role,'/api/employee/learning-interests/'+interest+'?userId='+b,'DELETE')).status).toBe(404);
    expect((await call(role,'/api/employee/notifications/read-all','POST',{userId:b})).data.updatedCount).toBe(0);
    expect((await call(role,learning+'?userId='+b)).data.detail.progress.progressPercent).toBe(0);
    expect((await call(role,admin+'/learning-summary')).status).toBe(403);
    for (const [path,method,body] of [[admin+'/roles','PUT',{roles:['system_admin']}],[admin+'/status','PUT',{isActive:false}],
      [admin+'/team','PUT',{memberIds:[ids.C]}],['/api/admin/community/posts/'+shared+'/moderate','POST',{status:'hidden'}]]) {
      expect((await call(role,path,method,body)).status).toBe(403);
    }
  }
  expect(await snapshot()).toEqual(before);
  const progress = () => query('SELECT * FROM module_progress WHERE user_id=$1',[b]);
  const original = await progress();
  const enrolled = await call('C',learning+'/enroll?userId='+b,'POST',{userId:b,progressPercent:100});
  expect(enrolled.status).toBe(200);
  expect(enrolled.data.detail.progress.progressPercent).toBe(0);
  expect(await progress()).toEqual(original);
  expect((await query('SELECT user_id FROM module_progress WHERE module_id=$1 ORDER BY user_id',[lesson])).map(x=>x.user_id))
    .toEqual([b,ids.C]);
  expect((await call('A','/api/admin/community/posts/'+shared+'/moderate','POST',{status:'hidden',reason:privateText})).status).toBe(200);
  expect((await call('C',posts+shared)).status).toBe(404);
}
