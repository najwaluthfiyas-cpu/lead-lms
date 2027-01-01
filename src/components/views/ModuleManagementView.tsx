import { useCallback, useEffect, useRef, useState } from 'react';
import { BookMarked, Plus, RefreshCw } from 'lucide-react';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { EmptyState, ErrorState, LoadingState } from '../ui/feedback';
import { useToast } from '../ui/toast';
import { authFetch, isDemo } from '../../lib/firebase';
import ModuleEditor, {newStage} from '../admin/ModuleEditor';
import { ModuleReview, setStatus } from '../admin/ModuleReview';
import {
  LEARNING_TIER_LABELS, NAVIGATION_MODE_LABELS, type AdminAuthoringTopicSuggestion,
  type AdminModuleDetailPayload, type AdminModuleRow, type AdminModuleUpsertInput,
  type ModuleCategorySummary,
} from '../../shared/types';

function emptyDraft(categoryId:number|null):AdminModuleUpsertInput {
  return { code:'',title:'',summary:'',categoryId,learningTier:'light',competencyLevel:'L1',
    navigationMode:'sequential',worksheetRequirement:'none',worksheetPrompt:'',learningObjectives:[''],topics:[],
    requiresMandatoryEvaluation:false,feedbackIsMandatory:false,evaluationPassingScore:70,
    estimatedMinutes:null,imageUrl:'',stages:[newStage('content',0)] };
}

export function ModuleManagementView() {
  const {notify} = useToast();
  const [modules,setModules] = useState<AdminModuleRow[]>([]);
  const [categories,setCategories] = useState<ModuleCategorySummary[]>([]);
  const [suggestions,setSuggestions] = useState<string[]>([]);
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState('');
  const [busy,setBusy] = useState(false);
  const [editor,setEditor] = useState<{initial:AdminModuleUpsertInput; published:boolean; id?:number; revision?:number}>();
  const generation = useRef(0);

  const load = useCallback(async ()=>{
    const token = ++generation.current;
    setLoading(true);
    setError('');
    try {
      const [mod,cat,topics] = await Promise.all([
        authFetch('/api/admin/modules'),authFetch('/api/learning/categories'),
        isDemo ? null : authFetch('/api/admin/learning/topics'),
      ]);
      if (!mod.ok || !cat.ok) throw new Error();
      const [list,groups,keywords] = await Promise.all([mod.json(),cat.json(),topics?.ok ? topics.json() : null]);
      if (token!==generation.current) return;
      setModules(list.modules);
      setCategories(groups.categories);
      setSuggestions((keywords?.suggestions ?? []).map((s:AdminAuthoringTopicSuggestion)=>s.topic));
    } catch {
      if (token===generation.current) setError('Could not load modules. Check the connection and try again.');
    } finally {
      if (token===generation.current) setLoading(false);
    }
  },[]);
  useEffect(()=>{void load();},[load]);
  useEffect(()=>{window.scrollTo(0,0);},[editor]);

  async function edit(id:number) {
    setBusy(true);
    try {
      const res = await authFetch('/api/admin/modules/'+id);
      if (!res.ok) throw new Error();
      const d:AdminModuleDetailPayload = (await res.json()).module;
      const {code,title,summary,categoryId,learningTier,competencyLevel,navigationMode,worksheetRequirement,
        worksheetPrompt,learningObjectives,topics,requiresMandatoryEvaluation,feedbackIsMandatory,
        evaluationPassingScore,estimatedMinutes,imageUrl,stages,rights} = d;
      const initial = {code,title,summary,categoryId,learningTier,competencyLevel,navigationMode,worksheetRequirement,
        worksheetPrompt,learningObjectives,topics,requiresMandatoryEvaluation,feedbackIsMandatory,
        evaluationPassingScore,estimatedMinutes,imageUrl,stages,rights};
      setEditor({initial,id,revision:d.revision,published:Boolean(d.publishedAt || d.status==='published')});
    } catch { notify({title:'Unable to open this module',description:'Refresh the list and try again.',tone:'error'}); }
    finally {setBusy(false);}
  }

  async function archive(mod:AdminModuleRow) {
    if (!window.confirm('Archive this module? It will no longer be available to learners.')) return;
    setBusy(true);
    try {
      await setStatus(mod.id,mod.revision,'archived');
      await load();
    } catch (err) {
      notify({title:'Archive failed',description:err instanceof Error ? err.message : 'Please try again.',tone:'error'});
    } finally {setBusy(false);}
  }

  if (editor) return <ModuleEditor {...editor} categories={categories} suggestions={suggestions}
    done={()=>{setEditor(undefined);void load();}}/>;
  const create = ()=>setEditor({initial:emptyDraft(categories[0]?.id ?? null),published:false});
  return <div className="space-y-6" lang="en-US">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-accent">Learning Academy · Sample</p>
        <h2 className="font-display text-2xl font-bold text-foreground sm:text-3xl">Module Management</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {isDemo ? 'Sample changes stay in this tab until you reload. The learner catalog is separate.' :
            'Save a draft, review its content and permissions, then publish to Explore Learning.'}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" onClick={()=>void load()} disabled={loading || busy}><RefreshCw size={16}/>Refresh</Button>
        <Button size="sm" onClick={create} disabled={loading || busy || !!error}><Plus size={16}/>Create Module</Button>
      </div>
    </div>
    {loading ? <LoadingState label="Loading modules…" rows={4}/> :
      error ? <ErrorState message={error} onRetry={load}/> :
      !modules.length ? <EmptyState icon={BookMarked} title="No modules yet" description="Start a Sample module."
        action={<Button onClick={create}>Create First Module</Button>}/> :
        <div className="space-y-3">{modules.map(mod=><Card key={mod.id}
          className="flex flex-wrap items-center justify-between gap-3 p-5">
          <div className="min-w-0 space-y-2 [overflow-wrap:anywhere]">
            <Badge variant={mod.status==='published'?'lime':'blue'} className="capitalize">{mod.status}</Badge>
            {mod.hasDraft && mod.status!=='draft' && <Badge variant="neutral">Unpublished changes</Badge>}
            <h3 className="font-display text-lg font-bold text-primary">{mod.title || 'Untitled draft'}</h3>
            <p className="text-sm text-muted-foreground">{mod.code} · {mod.categoryName ?? 'Uncategorized'} · {mod.competencyLevel}
              {' · '}{LEARNING_TIER_LABELS[mod.learningTier]} · {NAVIGATION_MODE_LABELS[mod.navigationMode]}</p>
            <p className="text-sm">{mod.stageCount} stages · {mod.enrollmentCount} enrolled · {mod.completionCount} completed</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" disabled={busy} onClick={()=>void edit(mod.id)}>Edit</Button>
            {(mod.hasDraft || isDemo && mod.status==='draft') &&
              <ModuleReview id={mod.id} done={()=>{notify({title:'Module published',tone:'success'});void load();}}/>}
            {!isDemo && mod.status==='published' && <Button variant="ghost" disabled={busy}
              onClick={()=>void archive(mod)}>Archive</Button>}
          </div>
        </Card>)}</div>}
  </div>;
}
