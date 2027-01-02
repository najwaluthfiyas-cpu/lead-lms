import test from 'node:test';
import assert from 'node:assert/strict';
import { summarize, reportCsv } from '../db/report-metrics.ts';

const attempt = (score, revision=1) => ({ score, passed:score>=80, at:'2027-01-04 11:30', revision,
  answers:{q:0},questions:[{id:'q',prompt:'Sample',correctIndex:revision===1 ? 1 : 0}] });
const row = (userId,status,attempts=[],moduleId=1) => ({
  userId, name:'  =Sample,"test"', moduleId, title:'\t@Sample', department:'＋Sample', status, attempts,
  stage:'-Sample', finished:['+Sample'], base:0,bonus:0,total:0, weeks:attempts.length?['2027-01-04']:[],
});
const input = { filters:{department:'\u200b=Sample'},modules:[],departments:[] };
const data = [row(1,'completed',[attempt(60),attempt(80,2),attempt(40)]),
  row(2,'in_progress',[attempt(0)]),row(3,'not_started'),row(1,'completed',[attempt(80)],2)];

test('Sample counts people once per module, attempts by edition and active people once per week',()=>{
  for (const [route,expected] of [['learning-evaluation',[1,2,50]],['activity-monitoring',[2,3,67]],
    ['learning-analytics',[1,2,50]]]) {
    const result = summarize({...input,route},data);
    const m = result.summaries[0];
    assert.deepEqual([m.count,m.total,m.rate],expected);
    assert.deepEqual(m.questions.map(q=>[q.revision,q.incorrect,q.attempts]),[[1,3,3],[2,0,1]]);
    assert.deepEqual(result.weekly,[{monday:'2027-01-04',active:2}]);
    assert.deepEqual(m.stopped,[{stage:'-Sample',count:1}]);
    assert.deepEqual(result.rows.map(r=>r.best),[80,0,null,80]);
    assert.doesNotMatch(JSON.stringify(result),/answers|correctIndex/);
    const csv=reportCsv(result);
    assert.ok(csv.includes(expected.map(n=>'"'+n+'"').join(',')));
    for(const value of ['  =Sample,""test""',' @Sample','＋Sample','-Sample','+Sample','\u200b=Sample'])
      assert.ok(csv.includes('"\''+value+'"'));
  }
});
test('No rows and no denominator are distinct',()=>{
  for(const route of ['learning-evaluation','learning-analytics']){
    assert.deepEqual(summarize({...input,route},[]).summaries,[]);
    const report=summarize({...input,route},[data[2]]);
    assert.equal(report.summaries[0].rate,null);
    assert.match(reportCsv(report),/"0","0","N\/A"/);
  }
});
