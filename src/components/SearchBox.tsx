'use client';
import {useEffect,useId,useMemo,useRef,useState} from 'react';
import Image from 'next/image'; import {useRouter} from 'next/navigation';
import {suggest,readRecent,saveRecent,POPULAR,type Suggestion}
 from '@/lib/searchSuggest';
import {formatPrice} from '@/lib/products';
import {useStore} from './StoreProvider';

const searchIcon=<svg width="18" height="18" viewBox="0 0 24 24" fill="none"
 stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
 <circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/></svg>;

/* Header search with as-you-type suggestions (Phase 3): matching products,
   categories, fabrics/colours from the real catalogue; recent searches and
   popular chips when empty. Full keyboard support: ↑/↓ move, Enter opens,
   Esc closes. Combobox/listbox ARIA pattern. */
export default function SearchBox({cls}:{cls:string}){
 const router=useRouter(); const{currency}=useStore();
 const[q,setQ]=useState(''); const[open,setOpen]=useState(false);
 const[active,setActive]=useState(-1); const[recent,setRecent]=useState<string[]>([]);
 const boxRef=useRef<HTMLFormElement>(null);
 const uid=useId().replace(/[^a-zA-Z0-9]/g,'');
 const listId='search-list-'+uid;

 const items:Suggestion[]=useMemo(()=>{
  if(q.trim())return suggest(q);
  return [
   ...recent.map(r=>({kind:'query' as const,label:r,sub:'Recent search',
     href:'/search?q='+encodeURIComponent(r)})),
   ...POPULAR.filter(p=>!recent.some(r=>r.toLowerCase()===p.toLowerCase()))
     .map(p=>({kind:'query' as const,label:p,sub:'Popular',
       href:'/search?q='+encodeURIComponent(p)})),
  ].slice(0,8);
 },[q,recent]);

 useEffect(()=>{ /* close on outside click */
  const h=(e:MouseEvent)=>{if(boxRef.current&&
   !boxRef.current.contains(e.target as Node))setOpen(false);};
  document.addEventListener('mousedown',h);
  return()=>document.removeEventListener('mousedown',h);},[]);

 const go=(s:Suggestion)=>{
  if(s.kind==='query')saveRecent(s.label.replace(/^Search for “|”$/g,''));
  setOpen(false);setActive(-1);router.push(s.href);};
 const submit=(e:React.FormEvent)=>{
  e.preventDefault();
  if(active>=0&&items[active]){go(items[active]);return;}
  const clean=q.trim(); if(!clean)return;
  saveRecent(clean);setOpen(false);
  router.push('/search?q='+encodeURIComponent(clean));};
 const onKey=(e:React.KeyboardEvent)=>{
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
   e.preventDefault(); if(!open){setOpen(true);return;}
   const d=e.key==='ArrowDown'?1:-1;
   setActive(a=>{const n=a+d;
    return n<-1?items.length-1:n>=items.length?-1:n;});
  }else if(e.key==='Escape'){setOpen(false);setActive(-1);}
 };

 return <form ref={boxRef} className={cls+' searchbox'} role="search"
  action="/search" onSubmit={submit}>
  <span className="search-ico">{searchIcon}</span>
  <input name="q" type="search" value={q} autoComplete="off"
   placeholder="Search dresses, linen, olive…"
   aria-label="Search products" role="combobox" aria-expanded={open}
   aria-controls={listId} aria-autocomplete="list"
   aria-activedescendant={active>=0?listId+'-'+active:undefined}
   onChange={e=>{setQ(e.target.value);setOpen(true);setActive(-1);}}
   onFocus={()=>{setRecent(readRecent());setOpen(true);}}
   onKeyDown={onKey}/>
  {open&&items.length>0&&<ul className="search-drop" role="listbox"
    id={listId} aria-label="Search suggestions">
   {!q.trim()&&<li className="search-drop-head" aria-hidden="true">
     {recent.length?'Recent & popular':'Popular right now'}</li>}
   {items.map((s,i)=><li key={s.kind+s.label+i} role="option"
     id={listId+'-'+i} aria-selected={i===active}
     className={'search-opt'+(i===active?' on':'')}
     onMouseEnter={()=>setActive(i)}
     onMouseDown={e=>{e.preventDefault();go(s);}}>
    {s.image
     ?<Image src={s.image} alt="" width={72} height={80} sizes="36px"/>
     :<span className="search-opt-ico" aria-hidden="true">{searchIcon}</span>}
    <span className="search-opt-main"><span>{s.label}</span>
     {s.sub&&<small>{s.sub}</small>}</span>
    {s.kind==='product'&&<span className="search-opt-price">
     {formatPrice(s.priceInr||0,currency)}</span>}
   </li>)}
  </ul>}
 </form>;
}

