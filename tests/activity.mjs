import { expect, test } from 'bun:test';
import { gradeActivity } from '../src/db/activity.ts';

test('activity answers follow the configured input and valid server keys only', () => {
  const response = {response:'Sample response'};
  const question = {id:'a',prompt:'Sample',options:['First','Second'],correctIndex:1};
  const questions = [question,{...question,id:'b',correctIndex:0}];
  for (const activityType of ['knowledge_check','scenario','quiz','interactive_video','guided_practice',
    'case_analysis','simulation','matching','sequencing']) {
    const config = {activityType,questions};
    for (const bad of [response,{choices:[]},{choices:[0]},{choices:[-1,1]},{choices:['1',0]},
      {choices:[0,2]},{choices:[1,0],correct:true}]) expect(gradeActivity(config,bad)).toBeNull();
    expect(gradeActivity(config,{choices:[1,0]}).scorePercent).toBe(100);
    expect(gradeActivity(config,{choices:[0,1]}).scorePercent).toBe(0);
    expect(gradeActivity({...config,questions:[{...question,correctIndex:2}]},{choices:[1]})).toBeNull();
    if (['matching','sequencing'].includes(activityType)) {
      expect(gradeActivity(config,{choices:[1,1]})).toBeNull();
    }
  }
  expect(gradeActivity({activityType:'quiz',questions},{choices:[0,0]}).scorePercent).toBe(50);
  for (const activityType of ['reflection','scenario','case_analysis']) {
    expect(gradeActivity({activityType,prompt:'Sample'},response).scorePercent).toBeNull();
  }
  for (const config of [{},{activityType:'other'},{activityType:'quiz'},{activityType:'reflection',questions},
    {activityType:'scenario',questions:[{}]}]) expect(gradeActivity(config,response)).toBeNull();
  const config = {activityType:'checklist',checklistItems:['First','Second']};
  for (const checkedIndices of [[],[0,0],['0',0],[-1],[2],['1a'],[null]]) {
    expect(gradeActivity(config,{checkedIndices})).toBeNull();
  }
  expect(gradeActivity(config,{checkedIndices:['1','0']}).answer).toEqual({checkedIndices:[0,1]});
});
