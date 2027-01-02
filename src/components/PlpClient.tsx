'use client';
import {useEffect,useMemo,useRef,useState,useTransition} from 'react';
import Link from 'next/link'; import {usePathname,useRouter,useSearchParams} from 'next/navigation';
import {PRODUCTS,CATEGORIES,type Product} from '@/lib/products';
import ProductCard from '@/components/ProductCard';
import RecentlyViewed from '@/components/RecentlyViewed';
import EmptyState from '@/components/EmptyState';
import {useFocusTrap} from '@/components/useFocusTrap';
import {parseFilters,filtersToParams,applyFilters,facetCounts,
 activeFilterCount,emptyFilters,PRICE_BANDS,SIZE_ORDER,
 type FilterState,type SortKey} from '@/lib/filters';

const BLURB:Record<string,string>={women:'Dresses, co-ords and tailoring in linen, organic cotton and wool.',
 men:'Overshirts, linen shirts and relaxed trousers, cut easy.',essentials:'Organic tees, hoodies and sets — the everyday uniform.',
 accessories:'Totes, scarves, belts and caps to finish the look.'};
const SWATCH:Record<string,string>={Terracotta:'#B4654A',Ivory:'#EFE9DC',Olive:'#6B7250',
 Ecru:'#E4DCC8',Sand:'#D6C3A3',Charcoal:'#333',White:'#fff',Brown:'#7A5230'};
const SUGGEST=[{label:'Linen',href:'/search?q=linen'},{label:'Dresses',href:'/search?q=dress'},
 {label:'Olive',href:'/search?q=olive'},{label:'Hoodie',href:'/search?q=hoodie'},
 {label:'Tote',href:'/search?q=tote'},{label:'Shop everything',href:'/shop'}];

export type PlpPreset=
 |{kind:'shop'}
 |{kind:'category';slug:string}
 |{kind:'search'};

/* One listing system for Shop / Category / Search (redesign plan §3.3).
   Filter+sort state lives in the URL: shareable, and Back from a PDP
   restores the same list. Scroll position is kept per-URL in
   sessionStorage so Back also lands where the shopper left off. */
export default function PlpClient({preset}:{preset:PlpPreset}){
 const sp=useSearchParams();const router=useRouter();const pathname=usePathname();
 const[items,setItems]=useState<Product[]>(PRODUCTS);
 const[sheet,setSheet]=useState(false);const[shown,setShown]=useState(24);
 const[pending,startTransition]=useTransition();
 const sheetRef=useFocusTrap(sheet,()=>setSheet(false));
 const restored=useRef(false);

 useEffect(()=>{fetch('/api/products').then(r=>r.json())
  .then(d=>{if(d.products)setItems(d.products);}).catch(()=>{});},[]);

 const lockedCat=preset.kind==='category'?preset.slug:'';
 const f=useMemo(()=>{const parsed=parseFilters(new URLSearchParams(sp.toString()));
  if(lockedCat)parsed.category=[lockedCat];
  if(preset.kind!=='search')parsed.q='';
  return parsed;},[sp,lockedCat,preset.kind]);

 const urlKey=pathname+'?'+sp.toString();
 useEffect(()=>{setShown(24);},[urlKey]);
 useEffect(()=>{ /* restore scroll once per mount, save as shopper scrolls */
  if(!restored.current){restored.current=true;
   try{const y=Number(sessionStorage.getItem('al_scroll:'+urlKey));
    if(y>0)requestAnimationFrame(()=>window.scrollTo(0,y));}catch{}}
  let t:ReturnType<typeof setTimeout>;
  const onScroll=()=>{clearTimeout(t);t=setTimeout(()=>{
   try{sessionStorage.setItem('al_scroll:'+urlKey,String(window.scrollY));}catch{}},150);};
  window.addEventListener('scroll',onScroll,{passive:true});
  return()=>{window.removeEventListener('scroll',onScroll);clearTimeout(t);};
 },[urlKey]);

 const update=(next:FilterState)=>{
  const params=filtersToParams(next,new URLSearchParams(sp.toString()));
  if(lockedCat)params.delete('category');
  if(preset.kind==='search'){if(f.q)params.set('q',f.q);else params.delete('q');}
  else params.delete('q');
  const qs=params.toString();
  startTransition(()=>router.replace(qs?pathname+'?'+qs:pathname,{scroll:false}));};
 const toggle=(key:'category'|'sub'|'size'|'colour'|'fabric'|'price',v:string)=>{
  const cur=f[key];update({...f,[key]:cur.includes(v)?cur.filter(x=>x!==v):[...cur,v]});};
 const clearAll=()=>update({...emptyFilters(f.q),category:lockedCat?[lockedCat]:[]});

 const list=useMemo(()=>applyFilters(items,f),[items,f]);
 const uniq=(vals:string[])=>[...new Set(vals)];
 const facets={
  category:CATEGORIES.map(c=>c.slug),
  sub:uniq(items.filter(p=>!lockedCat||p.category===lockedCat).map(p=>p.subcategory)),
  size:SIZE_ORDER.filter(s=>items.some(p=>p.sizes.includes(s))),
  colour:uniq(items.map(p=>p.colour)),
  fabric:uniq(items.map(p=>p.fabric)),
  price:PRICE_BANDS.map(b=>b.id),
 };
 const counts={
  category:facetCounts(items,f,'category',facets.category,(p,v)=>p.category===v),
  sub:facetCounts(items,f,'sub',facets.sub,(p,v)=>p.subcategory===v),
  size:facetCounts(items,f,'size',facets.size,(p,v)=>p.sizes.includes(v)),
  colour:facetCounts(items,f,'colour',facets.colour,(p,v)=>p.colour===v),
  fabric:facetCounts(items,f,'fabric',facets.fabric,(p,v)=>p.fabric===v),
  price:facetCounts(items,f,'price',facets.price,
   (p,v)=>!!PRICE_BANDS.find(b=>b.id===v)?.test(p.priceInr)),
 };
 const active=activeFilterCount(f)-(lockedCat?1:0);
 const catLabel=(slug:string)=>CATEGORIES.find(c=>c.slug===slug)?.label||slug;

 const chips:{label:string;remove:()=>void}[]=[
  ...(!lockedCat?f.category.map(v=>({label:catLabel(v),remove:()=>toggle('category',v)})):[]),
  ...f.sub.map(v=>({label:v,remove:()=>toggle('sub',v)})),
  ...f.size.map(v=>({label:'Size '+v,remove:()=>toggle('size',v)})),
  ...f.colour.map(v=>({label:v,remove:()=>toggle('colour',v)})),
  ...f.fabric.map(v=>({label:v,remove:()=>toggle('fabric',v)})),
  ...f.price.map(v=>({label:PRICE_BANDS.find(b=>b.id===v)?.label||v,
   remove:()=>toggle('price',v)})),
  ...(f.inStock?[{label:'In stock only',
   remove:()=>update({...f,inStock:false})}]:[]),
  ...((f.min>0||f.max>0)?[{label:(f.min>0?'₹'+f.min.toLocaleString('en-IN'):'₹0')+
   ' – '+(f.max>0?'₹'+f.max.toLocaleString('en-IN'):'any'),
   remove:()=>update({...f,min:0,max:0})}]:[]),
 ];

 const group=(title:string,body:React.ReactNode)=>(
  <details className="fgroup" open><summary>{title}</summary>
   <div className="fopts">{body}</div></details>);
 const opt=(key:'category'|'sub'|'size'|'colour'|'fabric'|'price',
  v:string,label:string,count:number,swatch?:string)=>(
  <label key={v} className={'fopt'+(count===0&&!f[key].includes(v)?' fopt-off':'')}>
   <input type="checkbox" checked={f[key].includes(v)}
    disabled={count===0&&!f[key].includes(v)}
    onChange={()=>toggle(key,v)}/>
   {swatch&&<span className="fdot" style={{background:swatch}} aria-hidden="true"/>}
   <span className="fopt-label">{label}</span>
   <span className="fopt-count">{count}</span></label>);

 const filterGroups=<>
  {!lockedCat&&group('Category',facets.category.map(v=>
   opt('category',v,catLabel(v),counts.category[v])))}
  {group('Type',facets.sub.map(v=>opt('sub',v,v,counts.sub[v])))}
  {group('Size',facets.size.map(v=>opt('size',v,v,counts.size[v])))}
  {group('Colour',facets.colour.map(v=>
   opt('colour',v,v,counts.colour[v],SWATCH[v]||'#ccc')))}
  {group('Fabric',facets.fabric.map(v=>opt('fabric',v,v,counts.fabric[v])))}
  {group('Price',PRICE_BANDS.map(b=>opt('price',b.id,b.label,counts.price[b.id])))}
  {group('Availability',
   <label className="fopt"><input type="checkbox" checked={f.inStock}
    onChange={e=>update({...f,inStock:e.target.checked})}/>
    <span className="fopt-label">In stock only</span></label>)}
 </>;

 const heading=preset.kind==='category'?catLabel(lockedCat)
  :preset.kind==='search'?(f.q?'Results for “'+f.q+'”':'Search')
  :(f.category.length===1?catLabel(f.category[0]):'Shop All');
 const crumb=preset.kind==='category'
  ?<><Link href="/">Home</Link> / <Link href="/shop">Shop</Link> / {catLabel(lockedCat)}
    {f.sub.length===1?' / '+f.sub[0]:''}</>
  :preset.kind==='search'
  ?<><Link href="/">Home</Link> / Search</>
  :<><Link href="/">Home</Link> / Shop</>;

 return <div className="wrap shopwrap">
  <p className="crumb muted">{crumb}</p>
  <h1>{heading}</h1>
  {preset.kind==='category'&&<p className="muted" style={{maxWidth:640}}>{BLURB[lockedCat]}</p>}

  <div className="plp-toolbar">
   <button className="filterbtn plp-filter-open" aria-haspopup="dialog"
    onClick={()=>setSheet(true)}>
    Filters{active>0?' ('+active+')':''}</button>
   <span className="muted" role="status">{list.length} {list.length===1?'product':'products'}</span>
   <label className="plp-sort">Sort
    <select aria-label="Sort products" value={f.sort}
     onChange={e=>update({...f,sort:e.target.value as SortKey})}>
     <option value="recommended">Recommended</option>
     <option value="newest">Newest</option>
     <option value="low">Price Low–High</option>
     <option value="high">Price High–Low</option>
    </select></label>
  </div>

  <div className="plp-layout">
   <aside className="filters plp-side" aria-label="Filters">{filterGroups}</aside>
   <div className="plp-content">
    {/* Chips live in the content column, never full-width over the
        sticky filter sidebar (QA 2027-01-02 overlap bug). */}
    {chips.length>0&&<div className="applied" aria-label="Applied filters">
     {chips.map(c=><button key={c.label} className="applied-chip" onClick={c.remove}
       aria-label={'Remove filter '+c.label}>{c.label}<span aria-hidden="true"> ×</span></button>)}
     <button className="linkbtn" onClick={clearAll}>Clear all</button>
    </div>}
    {list.length===0
     ?(preset.kind==='search'&&f.q&&active===0
       ?<><EmptyState title={'No matches for “'+f.q+'”'}
          body="Try a fabric, colour or category that we actually stock:"
          chips={SUGGEST}/>
         <h2>New this season</h2>
         <div className="grid">{items.filter(p=>p.isNew).slice(0,5)
          .map(p=><ProductCard key={p.id} p={p}/>)}</div></>
       :<EmptyState title="No products match those filters"
          body="Loosen a filter, or start again from the full collection."
          action={{label:'Clear all filters',onClick:clearAll}}
          chips={SUGGEST.slice(0,4)}/>)
     :<><div className={"grid"+(pending?" grid-pending":"")} aria-busy={pending}>{list.slice(0,shown)
        .map(p=><ProductCard key={p.id} p={p}/>)}</div>
       {shown<list.length&&<p className="loadmore">
        <button className="btn ghost" onClick={()=>setShown(shown+24)}>
         Load more ({list.length-shown} remaining)</button></p>}</>}
   </div>
  </div>

  {sheet&&<div className="overlay" onClick={()=>setSheet(false)}>
   <div ref={sheetRef as any} className="fsheet" role="dialog" aria-modal="true" aria-label="Filters"
    onClick={e=>e.stopPropagation()}>
    <div className="row fsheet-head"><h2>Filters</h2>
     <button autoFocus onClick={()=>setSheet(false)}>Close</button></div>
    <div className="fsheet-body">{filterGroups}</div>
    <div className="fsheet-foot">
     <button className="btn ghost" onClick={clearAll}>Clear all</button>
     <button className="btn" onClick={()=>setSheet(false)}>
      Show {list.length} {list.length===1?'product':'products'}</button>
    </div>
   </div></div>}

  <RecentlyViewed/>
 </div>;
}
