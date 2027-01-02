'use client';
import {useState} from 'react'; import {useRouter} from 'next/navigation';
export default function AdminLogin(){const[msg,setMsg]=useState('');const[busy,setBusy]=useState(false);const router=useRouter();
 const login=async(e:any)=>{e.preventDefault();setBusy(true);setMsg('');
  const f=new FormData(e.target);
  try{const r=await fetch('/api/admin/login',{method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({email:f.get('email'),password:f.get('password')})});
   const d=await r.json().catch(()=>({}));
   if(d.ok){router.replace('/admin');router.refresh();}
   else setMsg(d.error||'Login failed');
  }catch{setMsg('Could not reach the server. Try again.');}
  finally{setBusy(false);}};
 return <div className="wrap"><h1>Admin CMS</h1>
 <p className="muted">Owner access only. Sign in to manage the store.</p>
 <form className="stack" onSubmit={login}>
 <label>Email<input name="email" type="email" required autoComplete="username" placeholder="Admin email"/></label>
 <label>Password<input name="password" type="password" required autoComplete="current-password" placeholder="Password"/></label>
 <button className="btn" disabled={busy}>{busy?'Signing in…':'Log in'}</button></form>
 {msg&&<p className="lowstock" role="alert">{msg}</p>}</div>;}
