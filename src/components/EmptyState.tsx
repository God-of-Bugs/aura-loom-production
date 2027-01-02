'use client';
import Link from 'next/link';

/* Shared empty / zero-result block: always offers a next action,
   never a bare dead end. Chips link to real catalogue entries only. */
export default function EmptyState({title,body,chips,action}:{
 title:string;body?:string;
 chips?:{label:string;href:string}[];
 action?:{label:string;onClick:()=>void};
}){
 return <div className="empty">
  <p><strong>{title}</strong></p>
  {body&&<p className="muted">{body}</p>}
  {action&&<button className="btn ghost" onClick={action.onClick}>{action.label}</button>}
  {chips&&chips.length>0&&<nav className="chips" aria-label="Suggestions">
   {chips.map(c=><Link key={c.href+c.label} className="chip" href={c.href}>{c.label}</Link>)}
  </nav>}
 </div>;
}
