'use client';
import {useState} from 'react';
export default function Newsletter(){const[msg,setMsg]=useState('');const[busy,setBusy]=useState(false);
 const submit=async(e:any)=>{e.preventDefault();setBusy(true);const f=new FormData(e.target);
  try{const ctrl=new AbortController();const t=setTimeout(()=>ctrl.abort(),10000);
  const r=await fetch('/api/newsletter',{method:'POST',headers:{'Content-Type':'application/json'},signal:ctrl.signal,body:JSON.stringify({email:f.get('email')})});
  clearTimeout(t);const d=await r.json().catch(()=>({}));
  setMsg(d.ok?'Welcome to the list. First letter arrives with the seasonal edit.':(d.error||'Something went wrong.'));if(d.ok)e.target.reset();}catch{setMsg('Could not send just now. Please try again in a moment.');}finally{setBusy(false);}};
 return <form className="newsletter" onSubmit={submit}><label htmlFor="nl-email">The Linen Letter — new drops, no noise</label>
 <div className="row"><input id="nl-email" name="email" type="email" required placeholder="Your email" autoComplete="email"/>
 <button className="btn" disabled={busy}>{busy?'Joining…':'Join'}</button></div>
 {msg&&<p role="status" className="muted">{msg}</p>}</form>;}
