'use client';
import Link from 'next/link'; import {PRODUCTS} from '@/lib/products'; import {useStore} from '@/components/StoreProvider'; import ProductCard from '@/components/ProductCard';
export default function Wishlist(){const{wishlist}=useStore();
 const items=PRODUCTS.filter(p=>wishlist.includes(p.id));
 return <div className="wrap"><h1>Wishlist</h1>
 {items.length===0?<div className="empty"><p>Nothing saved yet.</p><p className="muted">Tap the heart on any product and it will wait for you here.</p>
 <Link className="btn" href="/shop">Browse the collection</Link></div>
 :<><p className="muted">{items.length} saved {items.length===1?'piece':'pieces'} · saved on this device</p>
 <div className="grid">{items.map(p=><ProductCard key={p.id} p={p}/>)}</div></>}</div>;}
