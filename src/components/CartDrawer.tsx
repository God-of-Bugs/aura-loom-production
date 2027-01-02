'use client';
import Link from 'next/link'; import Image from 'next/image'; import {useEffect,useState} from 'react';
import {PRODUCTS,formatPrice,FREE_SHIPPING_INR,CATEGORIES} from '@/lib/products';
import {useStore} from './StoreProvider';
import PriceBreakup from './PriceBreakup';
import EmptyState from './EmptyState';

/* Bag drawer (redesign plan §3.6): full price breakup via the shared
   PriceBreakup block, move-to-wishlist per line, honest empty state. */
export default function CartDrawer(){
 const{cart,cartOpen,setCartOpen,setQty,remove,currency,
  promo,applyPromo,clearPromo,wishlist,toggleWish}=useStore();
 const[code,setCode]=useState('');const[msg,setMsg]=useState('');const[busy,setBusy]=useState(false);
 const lines=cart.map(c=>({c,p:PRODUCTS.find(x=>x.id===c.productId)!})).filter(x=>x.p);
 const subtotal=lines.reduce((a,x)=>a+x.p.priceInr*x.c.qty,0);
 useEffect(()=>{if(!cartOpen)return;
  const h=(e:KeyboardEvent)=>{if(e.key==='Escape')setCartOpen(false);};
  window.addEventListener('keydown',h);
  return()=>window.removeEventListener('keydown',h);},[cartOpen,setCartOpen]);
 if(!cartOpen)return null;
 const apply=async()=>{setBusy(true);
  const ok=await applyPromo(code);setBusy(false);
  setMsg(ok?code.trim().toUpperCase()+' applied':'Promo not valid');};
 const inBag=(id:string)=>cart.filter(x=>x.productId===id).reduce((a,x)=>a+x.qty,0);
 const moveToWish=(id:string,size:string)=>{
  if(!wishlist.includes(id))toggleWish(id);
  remove(id,size);};
 return <div className="overlay" onClick={()=>setCartOpen(false)}>
 <aside className="drawer" role="dialog" aria-modal="true" aria-label="Shopping bag"
  onClick={e=>e.stopPropagation()}>
 <div className="row"><h2>Your Bag</h2>
  <button autoFocus onClick={()=>setCartOpen(false)}>Close</button></div>
 {lines.length===0
  ?<EmptyState title="Your bag is empty"
    body="Add something you love — start with a category:"
    chips={CATEGORIES.map(c=>({label:c.label,href:'/category/'+c.slug}))}/>
  :<>
 {subtotal<FREE_SHIPPING_INR
  ?<p>Add {formatPrice(FREE_SHIPPING_INR-subtotal,currency)} more for Free Shipping</p>
  :<p>Free express shipping unlocked</p>}
 <div className="progress"><div style={{width:Math.min(100,subtotal/FREE_SHIPPING_INR*100)+'%'}}/></div>
 {lines.map(({c,p})=>{const atCap=inBag(p.id)>=p.stock;
  return <div key={c.productId+c.size} className="cartline">
  <Image src={p.image} alt={p.name} width={128} height={144} sizes="64px" loading="lazy" style={{objectPosition:p.focal||'center'}}/>
  <div className="cartline-main"><strong>{p.name}</strong>
  <p className="muted">Size {c.size} · {formatPrice(p.priceInr,currency)} each</p>
  <div className="row cartline-actions">
   <span className="qtybox">
    <button aria-label={'Decrease quantity of '+p.name}
     onClick={()=>setQty(c.productId,c.size,c.qty-1)}>−</button>
    <span aria-label="Quantity">{c.qty}</span>
    <button aria-label={'Increase quantity of '+p.name} disabled={atCap}
     title={atCap?'Only '+p.stock+' in stock':undefined}
     onClick={()=>setQty(c.productId,c.size,c.qty+1)}>+</button></span>
   <button className="linkbtn" onClick={()=>moveToWish(p.id,c.size)}>Move to Wishlist</button>
   <button className="linkbtn" onClick={()=>remove(c.productId,c.size)}>Remove</button></div>
  {atCap&&<p className="muted">Max available stock in bag</p>}</div>
  <span className="cartline-total">{formatPrice(p.priceInr*c.qty,currency)}</span>
  </div>;})}
 {promo
  ?<p className="row"><span>{promo.code} applied: {promo.percent}% off</span>
    <button className="linkbtn" onClick={()=>{clearPromo();setMsg('');}}>Remove promo</button></p>
  :<div className="row"><input aria-label="Promo code" placeholder="Promo code (try AURA10)"
    value={code} onChange={e=>setCode(e.target.value)}/>
   <button className="btn ghost" disabled={busy||!code.trim()} onClick={apply}>
    {busy?'Checking…':'Apply'}</button></div>}
 {msg&&<p className="muted" role="status">{msg}</p>}
 <PriceBreakup subtotal={subtotal} promoCode={promo?.code}
  promoPercent={promo?.percent||0} currency={currency}/>
 <Link className="btn drawer-cta" href="/checkout"
  onClick={()=>setCartOpen(false)}>Proceed to Checkout</Link>
 <button className="btn ghost drawer-cta" onClick={()=>setCartOpen(false)}>
  Continue Shopping</button>
 </>}
 </aside></div>;
}
