'use client';
import Link from 'next/link'; import Image from 'next/image'; import {useState} from 'react';
import {Product,formatPrice} from '@/lib/products'; import {useStore} from './StoreProvider';
export default function ProductCard({p}:{p:Product}){const{add,currency,wishlist,toggleWish}=useStore();const[quick,setQuick]=useState(false);
 return <article className="card"><Link className="imgwrap" href={'/product/'+p.slug} prefetch={false}><Image src={p.image} alt={p.name} width={600} height={800} sizes="(max-width:820px) 75vw, 320px" loading="lazy" quality={90}/><Image className="angle2" src={p.category==='men'?'/images/men.webp':p.category==='accessories'?'/images/craft.webp':'/images/women.webp'} alt="" width={600} height={800} sizes="(max-width:820px) 75vw, 320px" loading="lazy" quality={90}/></Link>
 {(p.badge||p.isNew)&&<span className="tag">{p.badge||'New'}</span>}
 <button className="wish" aria-pressed={wishlist.includes(p.id)} aria-label={(wishlist.includes(p.id)?'Remove ':'Add ')+p.name+' to wishlist'} onClick={()=>toggleWish(p.id)}>{wishlist.includes(p.id)?'♥':'♡'}</button>
 <h3><Link href={'/product/'+p.slug} prefetch={false}>{p.name}</Link></h3><p className="muted">{p.colour} · {p.fabric}</p>
 <p className="price">{formatPrice(p.priceInr,currency)} <span className="muted">incl. taxes</span></p>
 {p.stock<=5&&<p className="lowstock">Only {p.stock} left in stock</p>}
 {quick?<div className="sizes" role="group" aria-label="Choose size">{p.sizes.map(s=><button key={s} aria-label={'Add size '+s} onClick={()=>add(p,s)}>{s}</button>)}</div>
 :<button className="btn ghost" onClick={()=>setQuick(true)}>Quick Add</button>}</article>;}
