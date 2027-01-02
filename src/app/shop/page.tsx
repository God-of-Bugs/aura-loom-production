'use client';
import {Suspense,useEffect,useMemo,useState} from 'react'; import {useSearchParams} from 'next/navigation';
import {PRODUCTS,Product} from '@/lib/products'; import ProductCard from '@/components/ProductCard'; import RecentlyViewed from '@/components/RecentlyViewed'; import Link from 'next/link';
function ShopInner(){const sp=useSearchParams();const[items,setItems]=useState<Product[]>(PRODUCTS);
 const[fopen,setFopen]=useState(false);const[shown,setShown]=useState(24);const[size,setSize]=useState('');const[colour,setColour]=useState('');const[fabric,setFabric]=useState(sp.get('fabric')||'');const[max,setMax]=useState(()=>{const m=Number(sp.get('max'));return m>0?m:10000;});const[min]=useState(()=>{const m=Number(sp.get('min'));return m>0?m:0;});const[sort,setSort]=useState('newest');
 useEffect(()=>{fetch('/api/products').then(r=>r.json()).then(d=>{if(d.products)setItems(d.products);}).catch(()=>{});},[]);
 const cat=sp.get('category')||'';const sub=sp.get('sub')||'';const q=(sp.get('q')||'').toLowerCase();
 const list=useMemo(()=>{let l=items.filter(p=>(!cat||p.category===cat)&&(!sub||p.subcategory===sub)&&(!q||[p.name,p.colour,p.fabric,p.subcategory].join(' ').toLowerCase().includes(q))&&(!size||p.sizes.includes(size))&&(!colour||p.colour===colour)&&(!fabric||p.fabric===fabric)&&p.priceInr<=max&&p.priceInr>=min);
  if(sort==='low')l=[...l].sort((a,b)=>a.priceInr-b.priceInr); if(sort==='high')l=[...l].sort((a,b)=>b.priceInr-a.priceInr);
  if(sort==='newest')l=[...l].sort((a,b)=>Number(b.isNew)-Number(a.isNew)); return l;},[items,cat,sub,q,size,colour,fabric,max,min,sort]);
 const uniq=(k:keyof Product)=>[...new Set(items.map(p=>String(p[k])))];
 useEffect(()=>{setShown(24);},[cat,sub,q,size,colour,fabric,max,sort]);
 const active=[size,colour,fabric].filter(Boolean).length+(max<10000?1:0);
 return <div className="wrap shopwrap"><h1>{cat?cat[0].toUpperCase()+cat.slice(1):'Shop All'}{sub?' — '+sub:''}</h1>
 <div className="filterbar"><button className="filterbtn" aria-expanded={fopen} onClick={()=>setFopen(!fopen)}>Filter &amp; Sort{active>0?' ('+active+')':''}<span aria-hidden="true">{fopen?' −':' +'}</span></button><span className="muted">{list.length} products</span></div>
 <div className="plp-layout"><div className={'filters'+(fopen?' open':'')}>
 <select aria-label="Filter by size" value={size} onChange={e=>setSize(e.target.value)}><option value="">Size</option>{['XS','S','M','L','XL','XXL'].map(s=><option key={s}>{s}</option>)}</select>
 <select aria-label="Filter by colour" value={colour} onChange={e=>setColour(e.target.value)}><option value="">Colour</option>{uniq('colour').map(s=><option key={s}>{s}</option>)}</select>
 {colour&&<button className="linkbtn" onClick={()=>setColour('')}>Clear colour: {colour}</button>}
 <select aria-label="Filter by fabric" value={fabric} onChange={e=>setFabric(e.target.value)}><option value="">Fabric</option>{uniq('fabric').map(s=><option key={s}>{s}</option>)}</select>
 <label>Max price ₹{max}<input type="range" min={900} max={10000} step={100} value={max} onChange={e=>setMax(+e.target.value)}/></label>
 <select aria-label="Sort products" value={sort} onChange={e=>setSort(e.target.value)}><option value="newest">Newest</option><option value="low">Price Low–High</option><option value="high">Price High–Low</option></select></div>
 <div><p className="muted countline">{list.length} products</p>
 {list.length===0?<div className="empty"><p>No products match those filters.</p><p className="muted">Loosen a filter or browse the full collection.</p><Link className="btn ghost" href="/shop">Clear filters</Link></div>
 :<><div className="grid">{list.slice(0,shown).map(p=><ProductCard key={p.id} p={p}/>)}</div>
 {shown<list.length&&<p className="loadmore"><button className="btn ghost" onClick={()=>setShown(shown+24)}>Load more ({list.length-shown} remaining)</button></p>}</>}
 </div></div><RecentlyViewed/></div>;}
export default function Shop(){return <Suspense><ShopInner/></Suspense>;}
