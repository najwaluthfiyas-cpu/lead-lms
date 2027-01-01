// Synthetic author input only. Never import this file in the browser.
export function sampleModule(categoryId, mandatory) {
  const questions = [
    ['What does a deadline tell you?', 'When to finish', 'Who to ask'],
    ['Who confirms an action?', 'The room', 'The owner'],
    ['Which next step can you verify?', 'Discuss someday', 'Check the draft by Friday'],
    ['Which statement is a fact?', 'Two tasks are open', 'The work looks easy'],
    ['What should you flag?', 'A known delay', 'A guess presented as fact'],
  ].map(([prompt, ...options], i) => ({
    id: 'check-' + i, prompt, options, correctIndex: [0, 1, 1, 0, 0][i],
    explanation: 'Check the owner, action and deadline against the written record.',
  }));
  const text = 'Record facts separately from guesses. Name the owner who confirms each action. Set a deadline and flag known delays.';
  const prompt = 'What could make a handover easier to verify?';
  const worksheetPrompt = 'Write a Sample action with an owner and deadline.';
  const stages = [
    { title:'Read the handover', stageType:'content', isRequired:true, contentBody:text,
      blocks:[{ type:'text', text, style:'plain' }], activityConfig:{} },
    { title:'Reflect', stageType:'activity', isRequired:false, contentBody:prompt,
      activityConfig:{ activityType:'reflection', prompt, ...(mandatory && {
        bonus:{ enabled:true, criterion:'stage_completed', amount:7 },
      }) } },
    { title:'Plan a handover', stageType:'worksheet', isRequired:false, contentBody:worksheetPrompt,
      activityConfig:mandatory ? { bonus:{ enabled:true, criterion:'worksheet_submitted', amount:11 } } : {} },
    { title:'Check your understanding', stageType:'evaluation', isRequired:true,
      contentBody:'Answer all five questions.', activityConfig:{ questions } },
    { title:'Rate this module', stageType:'feedback', isRequired:mandatory,
      contentBody:'How useful was this module?', activityConfig:{} },
  ].map((stage, sortOrder) => ({ ...stage, sortOrder, stageKey:stage.stageType, estimatedMinutes:3 }));
  return {
    code:mandatory ? 'S27-A' : 'S27-B', categoryId, competencyLevel:'L1', navigationMode:'guided_flexible',
    title:mandatory ? 'Sample handover essentials' : 'Sample follow-up practice',
    summary:'Practice a clear handover using fictional tasks.', estimatedMinutes:15,
    learningObjectives:['Identify the owner, action and deadline.'], topics:['Handover'],
    learningTier:mandatory ? 'standard' : 'light', worksheetRequirement:'optional', worksheetPrompt,
    requiresMandatoryEvaluation:true, evaluationPassingScore:80, feedbackIsMandatory:mandatory, stages,
    rights:{ source:'Sample Academy', usage:'Original Sample exercise', confirmed:true, download:false },
  };
}

export async function publishSamples(origin, token, categoryId) {
  async function post(path, body) {
    const response = await fetch(origin + '/api/admin/modules' + path, {
      method:'POST', headers:{ Authorization:'Bearer ' + token, 'Content-Type':'application/json' },
      body:JSON.stringify(body),
    });
    if (!response.ok) throw new Error('Sample publication failed at ' + (body.status ?? 'draft') + ' (' + response.status + ')');
    return response.json();
  }
  for (const mandatory of [true, false]) {
    const { module } = await post('', sampleModule(categoryId, mandatory));
    const path = '/' + module.id + '/status';
    await post(path, { status:'reviewed', revision:module.revision, accuracy:true, relevance:true, rights:true, sampleOnly:true });
    await post(path, { status:'published', revision:module.revision });
  }
}
