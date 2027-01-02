'use client';
import {useEffect,useMemo,useState} from 'react'; import Link from 'next/link';
import {PRODUCTS,Product,CATEGORIES} from '@/lib/products'; import ProductCard from '@/components/ProductCard';
const BLURB:Record<string,string>={women:'Dresses, co-ords and tailoring in linen, organic cotton and wool.',
 men:'Overshirts, linen shirts and relaxed trousers, cut easy.',essentials:'Organic tees, hoodies and sets — the everyday uniform.',
 accessories:'Totes, scarves, belts and caps to finish the look.'};
export default function CategoryClient({slug}:{slug:string}){
 const cat=CATEGORIES.find(c=>c.slug===slug);
 const[items,setItems]=useState<Product[]>(PRODUCTS.filter(p=>p.category===slug));
 const[shown,setShown]=useState(24);const[sub,setSub]=useState('');const[sort,setSort]=useState('newest');
 useEffect(()=>{fetch('/api/products').then(r=>r.json())
  .then(d=>{if(d.products)setItems(d.products.filter((p:Product)=>p.category===slug));})
  .catch(()=>{});},[slug]);
 useEffect(()=>{setShown(24);},[sub,sort]);
 const list=useMemo(()=>{let l=sub?items.filter(p=>p.subcategory===sub):items;
  if(sort==='low')l=[...l].sort((a,b)=>a.priceInr-b.priceInr);
  if(sort==='high')l=[...l].sort((a,b)=>b.priceInr-a.priceInr);
  if(sort==='newest')l=[...l].sort((a,b)=>Number(b.isNew)-Number(a.isNew));
  return l;},[items,sub,sort]);
 if(!cat)return <div className="wrap"><h1>Category not found</h1><Link href="/shop">Back to shop</Link></div>;
 const subs=[...new Set(items.map(p=>p.subcategory))];
 return <div className="wrap"><p className="muted"><Link href="/shop">Shop</Link> / {cat.label}</p>
 <h1>{cat.label}</h1><p className="muted" style={{maxWidth:640}}>{BLURB[slug]}</p>
 <nav className="chips" aria-label="Subcategories">
  <button className={'chip'+(sub===''?' chip-on':'')} aria-pressed={sub===''}
   onClick={()=>setSub('')}>All</button>
  {subs.map(s=><button key={s} className={'chip'+(sub===s?' chip-on':'')}
   aria-pressed={sub===s} onClick={()=>setSub(sub===s?'':s)}>{s}</button>)}
 </nav>
 <div className="row" style={{maxWidth:560}}><p className="muted">{list.length} products</p>
  <select aria-label="Sort products" value={sort} onChange={e=>setSort(e.target.value)}>
  <option value="newest">Newest</option><option value="low">Price Low–High</option>
  <option value="high">Price High–Low</option></select></div>
 <div className="grid">{list.slice(0,shown).map(p=><ProductCard key={p.id} p={p}/>)}</div>
 {shown<list.length&&<p className="loadmore">
  <button className="btn ghost" onClick={()=>setShown(shown+24)}>Load more</button></p>}
 </div>;}
