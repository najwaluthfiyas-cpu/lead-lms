import { useState } from 'react';
import { authFetch } from '@/src/lib/firebase';
import { Button } from '../ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '../ui/dialog';

export function OwnerActions({path,text,changed}:{path:string;text:string;changed:()=>void}) {
  const [body,setBody] = useState(text);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState(false);
  const [remove,setRemove] = useState(false);
  const [open,setOpen] = useState(false);
  const reply = path.includes('comments');
  async function submit() {
    setBusy(true);
    setError(false);
    try {
      const response = await authFetch('/api/community/'+path,remove ? {method:'DELETE'} :
        {method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({body})});
      if (!response.ok) throw Error();
      setOpen(false);
      changed();
    } catch { setError(true); }
    finally { setBusy(false); }
  }
  return <Dialog open={open} onOpenChange={value=>{
    if (busy) return;
    setOpen(value);
    if (value) {setBody(text);setRemove(false);setError(false);}
  }}>
    <DialogTrigger asChild><Button variant="outline" size="sm">Edit or delete {reply?'reply':'post'}</Button></DialogTrigger>
    <DialogContent>
      <DialogTitle>{remove?'Delete':'Edit'} your {reply?'reply':'post'}</DialogTitle>
      <DialogDescription>{remove?'This hides your writing from learners. The record remains for moderation.':
        'Use fictional Sample information only.'}</DialogDescription>
      {!remove && <textarea aria-label="Your writing" className="w-full rounded-lg border p-3" rows={5}
        value={body} maxLength={reply?2000:5000} onChange={e=>setBody(e.target.value)}/>}
      {error && <p role="alert">Unable to update. Try again or refresh the discussion.</p>}
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" disabled={busy} onClick={()=>setRemove(!remove)}>{remove?'Cancel':'Delete'}</Button>
        <Button disabled={busy || (!remove && body.trim().length<(reply?1:3))} onClick={submit}>
          {remove?'Confirm delete':'Save changes'}
        </Button>
      </div>
    </DialogContent>
  </Dialog>;
}
