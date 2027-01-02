'use client';
import {useEffect,useState} from 'react';
/* Day/night toggle. The initial theme is set before first paint by the
   inline script in layout.tsx (stored choice, else system preference),
   so this component only flips + persists it. Icon/label visibility is
   CSS-driven from html[data-theme] — no wrong-icon flash on load. */
const KEY='al-theme';
function apply(theme:string){
 document.documentElement.dataset.theme=theme;
 document.documentElement.style.colorScheme=theme;
 const meta=document.querySelector('meta[name="theme-color"]');
 if(meta)meta.setAttribute('content',theme==='dark'?'#171A15':'#FAF9F6');
}
const moon=<svg className="ico-moon" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z"/></svg>;
const sun=<svg className="ico-sun" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5 5l1.7 1.7M17.3 17.3 19 19M19 5l-1.7 1.7M6.7 17.3 5 19"/></svg>;
export default function ThemeToggle(){
 const[dark,setDark]=useState(false);
 useEffect(()=>{
  setDark(document.documentElement.dataset.theme==='dark');
  /* Follow live system changes only until the user picks a side. */
  const mq=window.matchMedia('(prefers-color-scheme: dark)');
  const onChange=(e:MediaQueryListEvent)=>{
   try{if(localStorage.getItem(KEY))return;}catch{}
   apply(e.matches?'dark':'light');setDark(e.matches);};
  mq.addEventListener('change',onChange);
  return()=>mq.removeEventListener('change',onChange);
 },[]);
 const flip=()=>{
  const next=document.documentElement.dataset.theme==='dark'?'light':'dark';
  apply(next);setDark(next==='dark');
  try{localStorage.setItem(KEY,next);}catch{}
 };
 return <button type="button" className="haction theme-toggle" onClick={flip}
  aria-pressed={dark}
  aria-label={dark?'Switch to day (light) mode':'Switch to night (dark) mode'}
  title={dark?'Day mode':'Night mode'}>
  {moon}{sun}
  <span className="haction-label lbl-night">Night</span>
  <span className="haction-label lbl-day">Day</span>
 </button>;
}
