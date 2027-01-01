import { ArrowUp, ArrowDown } from 'lucide-react';
import { blocksOf } from '../../shared/lesson';
import type { LearningStageAdmin, LessonBlock, EvaluationQuestionAdmin } from '../../shared/types';
import { Button } from '../ui/button';
import { Input } from '../ui/input';

export const field = 'block w-full min-h-11 rounded-md border border-input bg-card p-2 text-sm font-normal';
type StageProps = {stage:LearningStageAdmin; change:(patch:Partial<LearningStageAdmin>)=>void};

function Order({name,index,length,move,remove}: {
  name:string; index:number; length:number; move:(index:number)=>void; remove:()=>void;
}) {
  return <div className="flex flex-wrap items-center gap-1">
    <Button size="icon" variant="ghost" aria-label={'Move '+name+' up'} disabled={!index}
      onClick={()=>move(index-1)}><ArrowUp size={16}/></Button>
    <Button size="icon" variant="ghost" aria-label={'Move '+name+' down'} disabled={index===length-1}
      onClick={()=>move(index+1)}><ArrowDown size={16}/></Button>
    <Button variant="ghost" aria-label={'Remove '+name} onClick={remove}>Remove</Button>
  </div>;
}

function moved<T>(items:T[],from:number,to:number) {
  const next = [...items];
  next.splice(to,0,...next.splice(from,1));
  return next;
}

export function BlockEditor({stage,change}:StageProps) {
  const blocks = blocksOf(stage);
  function set(blocks:LessonBlock[]) { change({blocks,contentBody:''}); }
  function add(type:LessonBlock['type']) {
    const block:LessonBlock = type==='image' || type==='video' || type==='document'
      ? {type,url:'',text:''} : {type,text:''};
    set([...blocks,block]);
  }
  return <div className="space-y-3">
    {blocks.map((block,i)=>{
      const edit = (data:LessonBlock)=>set(blocks.map((b,j)=>i===j ? data : b));
      return <fieldset key={i} className="min-w-0 space-y-2 border-t pt-2">
        <div className="flex flex-wrap items-center justify-between">
          <strong className="capitalize">{i+1} · {block.type}</strong>
          <Order name={'block '+(i+1)} index={i} length={blocks.length} move={next=>set(moved(blocks,i,next))}
            remove={()=>set(blocks.filter((_,j)=>i!==j))}/>
        </div>
        <label className="block">{block.type==='image' ? 'Image description' : 'url' in block ? 'Media title' : 'Block text'}
          <textarea className={field} rows={block.type==='text'?4:2} value={block.text}
            maxLength={'url' in block ? 500 : block.type==='text' ? 25000 : 3000}
            onChange={e=>edit({...block,text:e.target.value})}/></label>
        {block.type==='text' && <label>Text style<select className={field} value={block.style ?? 'plain'}
          onChange={e=>edit({...block,style:e.target.value as typeof block.style})}>
          <option value="plain">Plain</option><option value="bold">Bold</option><option value="italic">Italic</option>
        </select></label>}
        {'url' in block && <label>Sample URL<Input value={block.url} maxLength={500}
          placeholder={'https://example.invalid/sample.'+({video:'mp4',document:'pdf',image:'png'}[block.type])}
          onChange={e=>edit({...block,url:e.target.value})}/></label>}
      </fieldset>;
    })}
    <p className="font-semibold">{blocks.length ? 'Add a block' : 'Choose your first block'}</p>
    <div className="flex flex-wrap gap-2">
      {(['text','image','video','document','callout','activity'] as const).map(type=>
        type==='activity' && stage.stageType!=='activity' ? null :
        <Button key={type} size="sm" variant="outline" disabled={blocks.length>=60}
          onClick={()=>add(type)}>+ {type==='document' ? 'PDF' : type}</Button>)}
    </div>
    <p className="text-muted-foreground">Use Sample links on https://example.invalid only. File uploads are deferred until M4. No external playback or downloads.</p>
  </div>;
}

export function BonusEditor({stage,change}:StageProps) {
  const {stageType,activityConfig:config} = stage;
  if (stage.isRequired || !['worksheet','activity'].includes(stageType)) return null;
  const bonus = config.bonus;
  const sheet = stageType==='worksheet';
  return <fieldset className="min-w-0 space-y-2 rounded-xl bg-muted p-3">
    <legend className="font-bold">Bonus XP</legend>
    <label>Completion criterion<select className={field} value={bonus?.criterion ?? ''}
      onChange={e=>change({activityConfig:{...config,bonus:e.target.value ?
        {enabled:true,criterion:sheet?'worksheet_submitted':'stage_completed',amount:0}:undefined}})}>
      <option value="">Off</option>
      {sheet ? <option value="worksheet_submitted">Worksheet submitted</option> :
        <option value="stage_completed">Activity completed</option>}
    </select></label>
    {bonus && <label className="block">Bonus amount<Input type="number" min={1} step={1}
      value={bonus.amount || ''} onChange={e=>change({activityConfig:{...config,bonus:{...bonus,amount:Number(e.target.value)}}})}/>
      Enter a positive whole number. Awarded once per learner.</label>}
  </fieldset>;
}

export function Questions({stage,change}:StageProps) {
  const questions = stage.activityConfig.questions ?? [];
  function set(questions:EvaluationQuestionAdmin[]) {
    change({activityConfig:{...stage.activityConfig,questions}});
  }
  return <div className="space-y-4">
    {questions.map((q,i)=>{
      const edit = (patch:Partial<EvaluationQuestionAdmin>)=>set(questions.map((o,j)=>i===j ? {...o,...patch} : o));
      return <fieldset key={q.id} className="min-w-0 space-y-2 border-t pt-3">
        <Order name={'question '+(i+1)} index={i} length={questions.length} move={to=>set(moved(questions,i,to))}
          remove={()=>set(questions.filter((_,j)=>i!==j))}/>
        <label className="block">Question {i+1}<Input value={q.prompt} maxLength={500}
          onChange={e=>edit({prompt:e.target.value})}/></label>
        {q.options.map((answer,k)=><label className="block" key={k}>Answer {k+1}
          <Input value={answer} maxLength={300}
            onChange={e=>edit({options:q.options.map((text,j)=>j===k ? e.target.value : text)})}/></label>)}
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" disabled={q.options.length>=6} onClick={()=>edit({options:[...q.options,'']})}>Add answer</Button>
          <Button variant="ghost" disabled={q.options.length<=2} onClick={()=>edit({
            options:q.options.slice(0,-1),correctIndex:Math.min(q.correctIndex,q.options.length-2),
          })}>Remove last answer</Button>
        </div>
        <label className="block">Correct answer<select className={field} value={q.correctIndex}
          onChange={e=>edit({correctIndex:Number(e.target.value)})}>
          {q.options.map((_,k)=><option key={k} value={k}>Answer {k+1}</option>)}</select></label>
        <label className="block">Explanation<textarea className={field} maxLength={2000} value={q.explanation ?? ''}
          onChange={e=>edit({explanation:e.target.value})}/></label>
      </fieldset>;
    })}
    <Button variant="outline" disabled={questions.length>=30} onClick={()=>set([...questions,{
      id:crypto.randomUUID(),prompt:'',options:['','',''],correctIndex:0,explanation:'',
    }])}>Add question</Button>
  </div>;
}
