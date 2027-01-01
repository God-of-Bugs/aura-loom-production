'use client';
import {useState} from 'react';
export default function Newsletter(){const[msg,setMsg]=useState('');const[busy,setBusy]=useState(false);
 const submit=async(e:any)=>{e.preventDefault();setBusy(true);const f=new FormData(e.target);
  const r=await fetch('/api/newsletter',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:f.get('email')})});
  const d=await r.json();setBusy(false);
  setMsg(d.ok?'Welcome to the list. First letter arrives with the seasonal edit.':(d.error||'Something went wrong.'));if(d.ok)e.target.reset();};
 return <form className="newsletter" onSubmit={submit}><label htmlFor="nl-email">The Linen Letter — new drops, no noise</label>
 <div className="row"><input id="nl-email" name="email" type="email" required placeholder="Your email" autoComplete="email"/>
 <button className="btn" disabled={busy}>{busy?'Joining…':'Join'}</button></div>
 {msg&&<p role="status" className="muted">{msg}</p>}</form>;}
