import { useCallback, useEffect, useRef, useState } from 'react';
import { authFetch, isDemo } from '../../lib/firebase';
import { safeMedia } from '../../shared/lesson';
import { normalizeTopicKeywords, type AdminModuleUpsertInput } from '../../shared/types';

type Form = AdminModuleUpsertInput;

export function useModuleDraft(initial:Form,id?:number,revision=0) {
  const [form,setForm] = useState(initial);
  const [stored,saved] = useState(initial);
  const [saving,setSaving] = useState(false);
  const [error,setError] = useState('');
  const version = useRef({id,revision});
  const pending = useRef(false);
  const dirty = form!==stored;
  const codeReady = /^[a-z0-9_-]{2,40}$/i.test(form.code.trim());
  const invalidLink = Boolean(form.imageUrl && !safeMedia('image',form.imageUrl)) ||
    form.stages.some(s=>s.blocks?.some(b=>'url' in b && b.url && !safeMedia(b.type,b.url)));
  const badAmount = form.stages.some(s=>{
    const b = s.activityConfig.bonus;
    return b && (!Number.isInteger(b.amount) || b.amount<1 || b.amount>2147483647);
  });
  const save = useCallback(async ()=>{
    if (pending.current) return false;
    pending.current=true;
    setSaving(true);
    setError('');
    const {id,revision} = version.current;
    try {
      const res = await authFetch('/api/admin/modules'+(id ? '/'+id : ''),{
        method:id ? 'PATCH' : 'POST',
        body:JSON.stringify({...form,revision,topics:normalizeTopicKeywords(form.topics ?? []),
          learningObjectives:form.learningObjectives.map(s=>s.trim()).filter(Boolean)}),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Check the fields and retry.');
      version.current={id:data.module.id,revision:data.module.revision};
      saved(form);
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Check the connection and try again.');
      return false;
    } finally {
      pending.current=false;
      setSaving(false);
    }
  },[form]);

  useEffect(()=>{
    if (!dirty || isDemo || !codeReady || invalidLink || badAmount || saving || error) return;
    const timer = window.setTimeout(()=>void save(),800);
    return ()=>clearTimeout(timer);
  },[dirty,codeReady,badAmount,invalidLink,saving,error,save]);

  useEffect(()=>{
    if (!dirty) return;
    const warn = (event:BeforeUnloadEvent)=>event.preventDefault();
    window.addEventListener('beforeunload',warn);
    return ()=>window.removeEventListener('beforeunload',warn);
  },[dirty]);

  const status = saving ? 'Saving…' : !codeReady ? 'Enter a code to start saving.' :
    invalidLink ? 'Use a Sample URL with a supported file extension.' :
    badAmount ? 'Enter a positive whole bonus amount before saving.' :
    error ? 'Not saved' : isDemo ? 'Sample only. Reloading clears changes.' :
    dirty ? 'Unsaved changes' : version.current.id ? 'Saved · Revision '+version.current.revision : 'New module';
  return {form,setForm,save,saving,status,dirty,error,canSave:codeReady && !saving && !badAmount && !invalidLink,
    retry:()=>void save()};
}
