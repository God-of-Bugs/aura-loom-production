'use client';
import {useState} from 'react';
export default function ContactForm(){const[msg,setMsg]=useState('');const[busy,setBusy]=useState(false);
 const submit=async(e:any)=>{e.preventDefault();setBusy(true);const f=new FormData(e.target);
  try{const ctrl=new AbortController();const t=setTimeout(()=>ctrl.abort(),10000);
  const r=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},signal:ctrl.signal,body:JSON.stringify({name:f.get('name'),email:f.get('email'),message:f.get('message')})});
  clearTimeout(t);const d=await r.json().catch(()=>({}));
  setMsg(d.ok?'Message received. We reply within one business day.':(d.error||'Something went wrong.'));if(d.ok)e.target.reset();}catch{setMsg('Could not send just now. Please try again in a moment.');}finally{setBusy(false);}};
 return <form className="stack" onSubmit={submit} noValidate>
 <label>Your name<input name="name" required autoComplete="name" placeholder="Full name"/></label>
 <label>Email<input name="email" type="email" required autoComplete="email" placeholder="you@example.com"/></label>
 <label>Message<textarea name="message" required rows={5} placeholder="Order help, sizing, anything else"/></label>
 {msg&&<p role="status">{msg}</p>}<button className="btn" disabled={busy}>{busy?'Sending…':'Send Message'}</button></form>;}
