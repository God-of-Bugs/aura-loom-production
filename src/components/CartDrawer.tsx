'use client';
import Link from 'next/link'; import Image from 'next/image'; import {useEffect,useState} from 'react';
import {PRODUCTS,formatPrice,FREE_SHIPPING_INR} from '@/lib/products'; import {useStore} from './StoreProvider';
export default function CartDrawer(){const{cart,cartOpen,setCartOpen,setQty,remove,currency}=useStore();const[promo,setPromo]=useState('');const[discount,setDiscount]=useState(0);const[msg,setMsg]=useState('');
 const lines=cart.map(c=>({c,p:PRODUCTS.find(x=>x.id===c.productId)!})).filter(x=>x.p);
 const subtotal=lines.reduce((a,x)=>a+x.p.priceInr*x.c.qty,0); const disc=Math.round(subtotal*discount/100);
 useEffect(()=>{localStorage.setItem('al_discount',String(discount));},[discount]);
 useEffect(()=>{if(!cartOpen)return;const h=(e:KeyboardEvent)=>{if(e.key==='Escape')setCartOpen(false);};window.addEventListener('keydown',h);return()=>window.removeEventListener('keydown',h);},[cartOpen,setCartOpen]);
 if(!cartOpen)return null;
 const apply=async()=>{const r=await fetch('/api/promos/validate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:promo})});const d=await r.json();
  if(d.ok){setDiscount(d.percent);localStorage.setItem('al_promo',promo.toUpperCase());setMsg(promo.toUpperCase()+' applied: '+d.percent+'% off');}else{setDiscount(0);localStorage.removeItem('al_promo');setMsg('Promo not valid');}};
 return <div className="overlay" onClick={()=>setCartOpen(false)}><aside className="drawer" role="dialog" aria-modal="true" aria-label="Shopping bag" onClick={e=>e.stopPropagation()}>
 <div className="row"><h2>Your Bag</h2><button autoFocus onClick={()=>setCartOpen(false)}>Close</button></div>
 {subtotal<FREE_SHIPPING_INR?<p>Add {formatPrice(FREE_SHIPPING_INR-subtotal,currency)} more for Free Shipping</p>:<p>Free express shipping unlocked</p>}
 <div className="progress"><div style={{width:Math.min(100,subtotal/FREE_SHIPPING_INR*100)+'%'}}/></div>
 {lines.length===0?<p className="muted">Your bag is empty.</p>:lines.map(({c,p})=><div key={c.productId+c.size} className="cartline">
  <Image src={p.image} alt={p.name} width={128} height={168} sizes="64px" loading="lazy"/><div><strong>{p.name}</strong><p className="muted">Size {c.size}</p>
  <div className="row"><button onClick={()=>setQty(c.productId,c.size,c.qty-1)}>-</button><span>{c.qty}</span><button onClick={()=>setQty(c.productId,c.size,c.qty+1)}>+</button>
  <button onClick={()=>remove(c.productId,c.size)}>Remove</button></div></div><span>{formatPrice(p.priceInr*c.qty,currency)}</span></div>)}
 <div className="row"><input aria-label="Promo code" placeholder="Promo code (try AURA10)" value={promo} onChange={e=>setPromo(e.target.value)}/><button className="btn ghost" onClick={apply}>Apply</button></div>
 {msg&&<p className="muted">{msg}</p>}
 <p>Subtotal: <strong>{formatPrice(subtotal-disc,currency)}</strong>{disc>0&&<span className="muted"> (saved {formatPrice(disc,currency)})</span>}</p>
 <Link className="btn" href="/checkout" onClick={()=>setCartOpen(false)}>Guest Checkout</Link></aside></div>;}
