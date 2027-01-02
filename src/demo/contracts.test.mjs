import test from 'node:test';
import assert from 'node:assert/strict';
import { contracts, receipts } from '../../tests/learning-contract.mjs';
import { demoFetch } from './index.ts';
import { selectDemoLearner } from '../lib/demoLearner.ts';
import { selectDemoRole } from '../lib/demoAdmin.ts';

globalThis.window = {location:{origin:'http://127.0.0.1'}};
test('shared employee contracts, restricted role and stale quiz receipt in demo', async()=>{
  selectDemoLearner('new');
  const path='learning/modules/1';
  const read = async (route, schema, method='GET', body, status=200)=>{
    const response=demoFetch('/api/'+route,{method,body:JSON.stringify(body)});
    assert.equal(response.status,status,route);
    return schema.parse(await response.json());
  };
  selectDemoRole('learning_academy');
  await read('learning/modules',receipts.error,'GET',undefined,403);
  selectDemoRole('employee');
  const {detail}=await read(path+'/enroll',receipts.detail,'POST');
  await read(path+'/position',receipts.position,'PUT',{stageKey:detail.stages[0].stageKey});
  for (const [i,choices] of [undefined,[1],[2,1,0],[1,3,0,2],[2]].entries()) {
    await read(path+'/stages/'+detail.stages[i].stageKey+'/complete',receipts.save,'POST',
      choices ? {activityResponse:{choices},attemptNumber:1} : {});
  }
  const answers=Object.fromEntries([0,1,2,0,0].map((n,i)=>['grafik-'+(i+1),n]));
  const body={answers,previousAttemptId:null};
  const result=await read(path+'/evaluation/attempt',receipts.evaluation,'POST',body);
  assert.equal(result.granted.baseXp,100);
  await read(path+'/evaluation/attempt',receipts.error,'POST',body,409);
  for (const [route,schema] of Object.entries(contracts)) await read(route,schema);
  selectDemoLearner('finished');
  const home = 'employee/home-dashboard';
  assert.equal((await read(home,contracts[home])).dashboard.snapshot.allPublishedCompleted,true);
  detail.stages.at(-1).activityConfig.questions[0].correctIndex=0;
  assert.equal(receipts.detail.safeParse({detail}).success,false);
});
