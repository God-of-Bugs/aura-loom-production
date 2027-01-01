'use client';
import {useEffect,useState} from 'react'; import Link from 'next/link';
import {PRODUCTS,Product,CATEGORIES} from '@/lib/products'; import ProductCard from '@/components/ProductCard';
const BLURB:Record<string,string>={women:'Dresses, co-ords and tailoring in linen, organic cotton and wool.',
 men:'Overshirts, linen shirts and relaxed trousers, cut easy.',essentials:'Organic tees, hoodies and sets — the everyday uniform.',
 accessories:'Totes, scarves, belts and caps to finish the look.'};
export default function CategoryClient({slug}:{slug:string}){
 const cat=CATEGORIES.find(c=>c.slug===slug);
 const[items,setItems]=useState<Product[]>(PRODUCTS.filter(p=>p.category===slug));const[shown,setShown]=useState(24);
 useEffect(()=>{fetch('/api/products').then(r=>r.json()).then(d=>{if(d.products)setItems(d.products.filter((p:Product)=>p.category===slug));}).catch(()=>{});},[slug]);
 if(!cat)return <div className="wrap"><h1>Category not found</h1><Link href="/shop">Back to shop</Link></div>;
 const subs=[...new Set(items.map(p=>p.subcategory))];
 return <div className="wrap"><p className="muted"><Link href="/shop">Shop</Link> / {cat.label}</p>
 <h1>{cat.label}</h1><p className="muted" style={{maxWidth:640}}>{BLURB[slug]}</p>
 <nav className="chips" aria-label="Subcategories">{subs.map(s=><Link key={s} className="chip" href={'/shop?category='+slug+'&sub='+encodeURIComponent(s)}>{s}</Link>)}</nav>
 <p className="muted">{items.length} products</p>
 <div className="grid">{items.slice(0,shown).map(p=><ProductCard key={p.id} p={p}/>)}</div>
 {shown<items.length&&<p className="loadmore"><button className="btn ghost" onClick={()=>setShown(shown+24)}>Load more</button></p>}</div>;}
