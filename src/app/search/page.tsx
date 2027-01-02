'use client';
import {Suspense,useEffect,useMemo,useState} from 'react'; import {useSearchParams} from 'next/navigation'; import Link from 'next/link';
import {PRODUCTS,Product} from '@/lib/products'; import ProductCard from '@/components/ProductCard'; import RecentlyViewed from '@/components/RecentlyViewed';
function Inner(){const sp=useSearchParams();const q=(sp.get('q')||'').trim().toLowerCase();
 const[items,setItems]=useState<Product[]>(PRODUCTS);const[shown,setShown]=useState(24);const[sort,setSort]=useState('newest');
 useEffect(()=>{fetch('/api/products').then(r=>r.json()).then(d=>{if(d.products)setItems(d.products);}).catch(()=>{});},[]);
 const list=useMemo(()=>{let l=q?items.filter(p=>[p.name,p.colour,p.fabric,p.category,p.subcategory].join(' ').toLowerCase().includes(q)):items;
  if(sort==='low')l=[...l].sort((a,b)=>a.priceInr-b.priceInr);
  if(sort==='high')l=[...l].sort((a,b)=>b.priceInr-a.priceInr);
  if(sort==='newest')l=[...l].sort((a,b)=>Number(b.isNew)-Number(a.isNew));
  return l;},[items,q,sort]);
 return <div className="wrap"><h1>{q?'Results for “'+sp.get('q')+'”':'Search'}</h1>
 <div className="row" style={{maxWidth:560}}><p className="muted">{list.length} {list.length===1?'product':'products'} found</p>
 <select aria-label="Sort products" value={sort} onChange={e=>setSort(e.target.value)}>
 <option value="newest">Newest</option><option value="low">Price Low–High</option>
 <option value="high">Price High–Low</option></select></div>
 {list.length===0?<div className="empty"><p>No matches for that search.</p><p className="muted">Try a fabric, colour or category.</p>
 <Link className="btn ghost" href="/shop">Shop everything</Link></div>
 :<><div className="grid">{list.slice(0,shown).map(p=><ProductCard key={p.id} p={p}/>)}</div>
 {shown<list.length&&<p className="loadmore"><button className="btn ghost" onClick={()=>setShown(shown+24)}>Load more ({list.length-shown} remaining)</button></p>}</>}
 <RecentlyViewed/></div>;}
export default function Search(){return <Suspense><Inner/></Suspense>;}
