'use client';
import Link from 'next/link'; import Image from 'next/image'; import {useState} from 'react';
import {Product,formatPrice} from '@/lib/products'; import {useStore} from './StoreProvider';
// Card v2 (Phase 1): fixed anatomy + fixed-height info so grid rows align.
// Quick Add is a hover bar on desktop / corner "+" on touch — no full-width
// button under every card. Size row overlays the photo bottom.
export default function ProductCard({p}:{p:Product}){
 const{add,currency,wishlist,toggleWish}=useStore();
 const[quick,setQuick]=useState(false);
 const wished=wishlist.includes(p.id);
 const soldOut=p.stock===0;
 return <article className="card">
  <div className="card-media">
   <Link className="imgwrap" href={'/product/'+p.slug} prefetch={false}
    aria-label={p.name}>
    <Image src={p.image} alt={p.name} width={585} height={660}
     sizes="(max-width:820px) 46vw, (max-width:1200px) 23vw, 260px"
     style={{objectPosition:p.focal||'center'}}
     loading="lazy" quality={75}/></Link>
   {(p.badge||p.isNew)&&<span className="tag">{p.badge||'New'}</span>}
   <button className="wish" aria-pressed={wished}
    aria-label={(wished?'Remove ':'Add ')+p.name+(wished?' from wishlist':' to wishlist')}
    onClick={()=>toggleWish(p.id)}><span key={String(wished)} className="wish-heart" aria-hidden="true">{wished?'♥':'♡'}</span></button>
   {!soldOut&&!quick&&<>
    <button className="quickbar" onClick={()=>setQuick(true)}
     aria-label={'Quick add '+p.name}>Quick Add +</button>
    <button className="quickplus" onClick={()=>setQuick(true)}
     aria-label={'Quick add '+p.name}>+</button></>}
   {!soldOut&&quick&&<div className="card-sizes" role="group"
     aria-label={'Choose size for '+p.name}>
    <span className="card-sizes-label">Select size</span>
    <div className="sizes">{p.sizes.map(s=><button key={s}
     aria-label={'Add size '+s} onClick={()=>{add(p,s);setQuick(false);}}>{s}</button>)}
     <button className="card-sizes-close" aria-label="Close size picker"
      onClick={()=>setQuick(false)}>✕</button></div></div>}
  </div>
  <div className="card-info">
   <h3><Link href={'/product/'+p.slug} prefetch={false} title={p.name}>{p.name}</Link></h3>
   <p className="muted card-meta">{p.colour} · {p.fabric}</p>
   {/* Single-string text nodes so accessible text keeps its spaces
       ("₹5,499 incl. taxes", "Only 3 left in stock") — QA 2027-01-02. */}
   <p className="price">{formatPrice(p.priceInr,currency)+' '}
    <span className="muted incl">incl. taxes</span></p>
   <p className="card-status" aria-live="off">
    {soldOut?<span className="soldout">Sold out</span>
     :p.stock<=3?<span className="lowstock">{'Only '+p.stock+' left in stock'}</span>
     :'\u00A0'}</p>
  </div>
 </article>;}
