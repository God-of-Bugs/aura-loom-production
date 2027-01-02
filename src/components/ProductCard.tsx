'use client';
import Link from 'next/link'; import Image from 'next/image'; import {useState} from 'react';
import {Product,formatPrice} from '@/lib/products'; import {useStore} from './StoreProvider';
export default function ProductCard({p}:{p:Product}){const{add,currency,wishlist,toggleWish}=useStore();const[quick,setQuick]=useState(false);
 const wished=wishlist.includes(p.id);
 return <article className="card"><Link className="imgwrap" href={'/product/'+p.slug} prefetch={false}>
 <Image src={p.image} alt={p.name} width={585} height={660} sizes="(max-width:820px) 46vw, (max-width:1200px) 23vw, 260px" loading="lazy" quality={85}/></Link>
 {(p.badge||p.isNew)&&<span className="tag">{p.badge||'New'}</span>}
 <button className="wish" aria-pressed={wished} aria-label={(wished?'Remove ':'Add ')+p.name+(wished?' from wishlist':' to wishlist')} onClick={()=>toggleWish(p.id)}>{wished?'♥':'♡'}</button>
 <h3><Link href={'/product/'+p.slug} prefetch={false}>{p.name}</Link></h3><p className="muted">{p.colour} · {p.fabric}</p>
 <p className="price">{formatPrice(p.priceInr,currency)} <span className="muted">incl. taxes</span></p>
 {p.stock<=3&&p.stock>0&&<p className="lowstock">Only {p.stock} left in stock</p>}
 {p.stock===0?<button className="btn ghost" disabled>Sold out</button>
 :quick?<div className="sizes" role="group" aria-label="Choose size">{p.sizes.map(s=><button key={s} aria-label={'Add size '+s} onClick={()=>add(p,s)}>{s}</button>)}</div>
 :<button className="btn ghost" onClick={()=>setQuick(true)}>Quick Add</button>}</article>;}
