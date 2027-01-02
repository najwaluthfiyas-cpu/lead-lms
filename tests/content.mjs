import { expect } from 'bun:test';

export async function checkContent({call, query, ids}) {
  async function send(role,path,method='GET',body={},expected=200) {
    const result = await call(role,path,method,body);
    expect([path,result.status,result.data.code]).toEqual([path,expected,result.data.code]);
    return result.data;
  }
  const base='/api/knowledge/resources';
  const admin='/api/admin/knowledge/resources';
  const [{id:categoryId}] = await query('SELECT id FROM module_categories ORDER BY id LIMIT 1');
  const [{id:resourceTypeId}] = await query("SELECT id FROM knowledge_resource_types WHERE slug='e-book'");
  const form = {title:'Sample guide',description:'Sample exercise',contentFormat:'article',resourceTypeId,categoryId,
    topics:['Team'],authorSource:'Sample Academy',contentBody:'Sample private edition',contentOwnerId:ids.A,
    publicationChecklist:{relevantAndUseful:true,standaloneComplete:true,accurateAndCurrent:true,
      clearLanguage:true,completeMetadata:true,clearUsageRights:true,accessAndDownloadConfigured:true,academyReviewedApproved:true}};
  await send('A',admin,'POST',{...form,resourceUrl:'https://example.invalid.evil/guide.pdf'},400);
  await send('A',admin,'POST',{...form,allowDownload:true},400);
  await send('A',admin,'POST',{...form,authorSource:' ',accessRights:'Sample'},400);
  await send('A',admin,'POST',{...form,downloadUrl:'http://example.invalid/book.pdf'},400);
  const [{id:legacy}]=await query(`INSERT INTO knowledge_resources(title,description,category_id,resource_type_id,
    content_format,author_source,content_body,allow_download,status,resource_url,download_url,publication_checklist,
    content_owner_id,access_rights) VALUES ('Sample legacy','Sample legend',$1,$2,'article','Sample',
    'Sample hidden text',true,'published','https://example.invalid/book.pdf','https://example.invalid/book.pdf',
    $3,$4,'Sample historical') RETURNING id`,[categoryId,resourceTypeId,form.publicationChecklist,ids.A]);
  await send('A',admin+'/'+legacy+'/status','POST',{revision:0,status:'published'},400);
  await send('E',base+'/'+legacy,'GET',{},404);
  await send('E',base+'/'+legacy+'/download','POST',{edition:1},404);
  await send('E',base+'/'+legacy+'/bookmark','POST',{},404);
  expect((await send('E',base+'?search=legend')).resources).toHaveLength(0);
  const {resource} = await send('A',admin,'POST',form,201);
  const path=base+'/'+resource.id;
  const edit=admin+'/'+resource.id;
  const publish=(revision,expected,status='published')=>send('A',edit+'/status','POST',{revision,status},expected);
  const save=(revision,changes)=>send('A',edit,'PATCH',{...form,accessRights:'Sample original',revision,...changes});
  const download=(edition,expected)=>send('E',path+'/download','POST',{edition},expected);
  await publish(0,400);
  await send('E',path,'GET',{},404);
  await send('E',path+'/bookmark','POST',{},404);
  await save(0,{});
  await publish(0,400);
  await publish(1);
  expect((await send('E',path)).resource.allowDownload).toBe(false);
  await download(2,403);
  await save(2,{allowDownload:true,contentBody:'Sample new edition'});
  expect((await send('E',path)).resource.contentBody).toBe(form.contentBody);
  await download(2,403);
  await publish(3);
  await download(2,404);
  await send('E',path+'/download','POST',{},400);
  await send('E',path+'/download','POST',{edition:[4]},400);
  for (const role of ['S','A']) {
    await send(role,path,'GET',{},403);
    await send(role,path+'/download','POST',{edition:4},403);
  }
  await send('T',edit+'/status','POST',{revision:4,status:'archived'},403);
  await send('A',edit,'PATCH',{...form,revision:2},400);
  expect((await download(4)).contentBody).toContain('Sample new edition');
  const personal=async()=> (await send('E','/api/employee/knowledge-personal')).knowledgePersonal;
  expect((await personal()).accessHistory.some(x=>x.resourceId===resource.id)).toBe(true);
  expect((await personal()).savedResources).toHaveLength(0);
  await Promise.all([1,2].map(()=>send('E',path+'/bookmark','POST')));
  expect((await personal()).savedResources).toHaveLength(1);
  await publish(4,200,'archived');
  await download(4,404);
  await send('E',path,'GET',{},404);
  expect(JSON.stringify(await personal())).not.toContain('Sample guide');
  await query(`INSERT INTO knowledge_resources(title,description,category_id,resource_type_id,content_format,
    author_source,access_rights,content_body,publication_checklist,status,edition,reviewed_by,topics)
    SELECT 'Sample '||(n%10),CASE WHEN n=1 THEN '100%_test' ELSE 'Batch' END,$1,$2,'article',
    'Sample','Original','Sample text',$3,'published',1,$4,'["Team"]' FROM generate_series(1,1000) n`,
    [categoryId,resourceTypeId,form.publicationChecklist,ids.A]);
  const list=async q=>(await send('T',base+'?'+q)).resources;
  for (const q of ['page=0','page=1.1','page=1&page=2','format=exe','sort=id','search[]=x']) {
    await send('E',base+'?'+q,'GET',{},400);
  }
  expect(await list('search=100%25_test')).toHaveLength(1);
  expect(await list('search=absent')).toHaveLength(0);
  const pages=[];
  for (let page=1;page<=51;page++) {
    const data=await send('T',base+'?sort=title&search=sample&topic=team&resourceType=e-book&format=article&page='+page);
    expect(data.hasNext).toBe(page<50);
    expect(data.resources.length).toBe(page<=50?20:0);
    pages.push(...data.resources.map(r=>r.id));
  }
  expect(pages).toEqual((await query("SELECT id FROM knowledge_resources WHERE edition=1 AND status='published' ORDER BY title,id")).map(x=>x.id));
  const posts='/api/community/posts';
  const {post}=await send('E',posts,'POST',{body:'Sample test post',postType:'discussion'},201);
  const target=posts+'/'+post.id;
  await send('T',target,'PATCH',{body:'Sample stolen'},404);
  await send('E',target,'PATCH',{body:'Sample changed'});
  const reply=(await send('T',target+'/comments','POST',{body:'Sample reply'},201)).comment;
  const comment='/api/community/comments/'+reply.id;
  await send('E',comment,'DELETE',{},404);
  await send('T',comment,'PATCH',{body:'Sample amended'});
  for (const [suffix,method] of [['/save','POST'],['/reaction','PUT']]) {
    await Promise.all([1,2].map(()=>send('T',target+suffix,method)));
  }
  expect((await send('T',target)).post.likeCount).toBe(1);
  const reports='/api/community/reports';
  const report=async(targetType,targetId)=>{
    const results=await Promise.all([1,2].map(()=>call('B',reports,'POST',{targetType,targetId,reason:'Sample confidential'})));
    expect(results.map(r=>r.status).sort()).toEqual([201,409]);
    return results.find(r=>r.status===201).data.report.id;
  };
  const resolve=(id,status)=>call('A','/api/admin/community/reports/'+id+'/resolve','POST',{status,resolutionNote:'Sample reviewed'});
  const first=await report('comment',reply.id);
  expect((await resolve(first,'dismissed')).status).toBe(200);
  await send('T',comment,'DELETE');
  expect(JSON.stringify(await send('E',target))).not.toContain('Sample amended');
  const second=await report('post',post.id);
  const hide='/api/admin/community/posts/'+post.id+'/moderate';
  await send('A',hide,'POST',{status:'hidden'},400);
  const hideResults=await Promise.all([1,2].map(()=>call('A',hide,'POST',{status:'hidden',reason:'Sample reviewed'})));
  expect(hideResults.map(r=>r.status).sort()).toEqual([200,400]);
  expect((await Promise.all([1,2].map(()=>resolve(second,'action_taken')))).map(r=>r.status).sort()).toEqual([200,400]);
  for (const suffix of ['','?saved=true','?search=changed','?feed=for_you']) {
    expect(JSON.stringify(await send('T',posts+suffix))).not.toContain('Sample changed');
  }
  await send('E',target,'GET',{},404);
  const own=(await send('E',posts,'POST',{body:'Sample withdraw',postType:'discussion'},201)).post;
  await send('E',posts+'/'+own.id,'DELETE');
  await send('E',posts+'/'+own.id,'GET',{},404);
  expect(await query('SELECT status,body FROM community_posts WHERE id=$1',[own.id])).toEqual([{status:'removed',body:'Sample withdraw'}]);
  await send('A','/api/admin/community/posts/'+own.id+'/moderate','POST',{status:'active',reason:'Sample restore'},400);
  expect(await query("SELECT count(*)::int AS n FROM community_saved_posts WHERE post_id=$1 AND user_id=$2",[post.id,ids.T])).toEqual([{n:1}]);
  const [audit]=await query("SELECT * FROM audit_logs WHERE action='community_report.action_taken' AND resource_id=$1",[String(second)]);
  expect([audit.actor_user_id,audit.after_state.creator,audit.after_state.targetId]).toEqual([ids.A,ids.E,post.id]);

  // A match older than an entire page must outrank every newer non-match.
  await send('E',base+'/'+pages[0]+'/bookmark','POST');
  const [older] = await query(`INSERT INTO community_posts
    (author_user_id,post_type,body,category_id,shared_resource_id,created_at)
    VALUES ($1,'shared_resource','Sample ranking older',$2,$3,now()-interval '1 day') RETURNING id`,
    [ids.T,categoryId,pages[0]]);
  const newer = await query(`INSERT INTO community_posts(author_user_id,post_type,body,created_at)
    SELECT $1,'discussion','Sample ranking '||n,now() FROM generate_series(1,21) n RETURNING id`,[ids.T]);
  const newest = newer.map(x=>x.id).sort((a,b)=>b-a);
  await query(`INSERT INTO community_posts(author_user_id,post_type,body,category_id,shared_resource_id,status)
    VALUES ($1,'shared_resource','Sample ranking hidden',$2,$3,'hidden'),
           ($1,'shared_resource','Sample ranking archived',NULL,$4,'active')`,[ids.T,categoryId,pages[0],resource.id]);
  const ranked = (feed,page)=>send('E',posts+'?search=ranking&feed='+feed+'&page='+page);
  const one = await ranked('for_you',1);
  const two = await ranked('for_you',2);
  expect([one.hasNext,two.hasNext,one.posts.length,two.posts.length]).toEqual([true,false,20,3]);
  expect([one.posts[0].id,one.posts[0].relevanceScore]).toEqual([older.id,5]);
  const archived = one.posts[1];
  expect([archived.body,archived.sharedResource,archived.relevanceScore]).toEqual(['Sample ranking archived',null,0]);
  expect([...one.posts,...two.posts].map(x=>x.id)).toEqual([older.id,archived.id,...newest]);
  expect((await ranked('latest',1)).posts.map(x=>x.id)).toEqual([archived.id,...newest.slice(0,19)]);
}
