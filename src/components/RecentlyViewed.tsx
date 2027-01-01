'use client';
import {useEffect,useState} from 'react'; import {PRODUCTS,Product} from '@/lib/products'; import ProductCard from './ProductCard';
export function recordView(id:string){try{const cur:string[]=JSON.parse(localStorage.getItem('al_recent')||'[]');
 localStorage.setItem('al_recent',JSON.stringify([id,...cur.filter(x=>x!==id)].slice(0,8)));}catch{}}
export default function RecentlyViewed({exclude}:{exclude?:string}){const[items,setItems]=useState<Product[]>([]);
 useEffect(()=>{try{const ids:string[]=JSON.parse(localStorage.getItem('al_recent')||'[]');
  setItems(ids.filter(id=>id!==exclude).map(id=>PRODUCTS.find(p=>p.id===id)).filter(Boolean) as Product[]);}catch{}},[exclude]);
 if(items.length===0)return null;
 return <section aria-label="Recently viewed"><h2>Recently Viewed</h2><div className="grid">{items.slice(0,4).map(p=><ProductCard key={p.id} p={p}/>)}</div></section>;}
