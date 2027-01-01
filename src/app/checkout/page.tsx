'use client';
import {useEffect,useState} from 'react'; import {track} from '@/lib/analytics'; import {PRODUCTS,formatPrice,FREE_SHIPPING_INR} from '@/lib/products'; import {useStore} from '@/components/StoreProvider';
export default function Checkout(){const{cart,clear,currency}=useStore();const[done,setDone]=useState<any>(null);const[err,setErr]=useState('');
 useEffect(()=>{track('InitiateCheckout',{currency});try{const saved=JSON.parse(localStorage.getItem('al_saved_details')||'null');if(saved){for(const k of ['name','email','phone','address','city']){const el=document.querySelector(`[name="${k}"]`) as HTMLInputElement|null;if(el)el.value=saved[k]||'';}}}catch{}},[]);
 const lines=cart.map(c=>({c,p:PRODUCTS.find(x=>x.id===c.productId)!})).filter(x=>x.p);
 const subtotal=lines.reduce((a,x)=>a+x.p.priceInr*x.c.qty,0);
 const discount=typeof window!=='undefined'?Number(localStorage.getItem('al_discount')||0):0;
 const shipping=subtotal>=FREE_SHIPPING_INR||subtotal===0?0:199;
 const submit=async(e:any)=>{e.preventDefault();const f=new FormData(e.target);if(f.get('save'))localStorage.setItem('al_saved_details',JSON.stringify({name:f.get('name'),email:f.get('email'),phone:f.get('phone'),address:f.get('address'),city:f.get('city')}));
  const r=await fetch('/api/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({
   customer:{name:f.get('name'),email:f.get('email'),phone:f.get('phone'),address:f.get('address'),city:f.get('city'),country:f.get('country')},
   items:cart,payment:currency==='AED'?'stripe':f.get('payment'),discountPercent:discount,promoCode:localStorage.getItem('al_promo')||undefined,currency})});
  const d=await r.json(); if(d.ok){sessionStorage.setItem('al_last_order',JSON.stringify(d));clear();window.location.href='/order-confirmation';}else setErr(d.error||'Something went wrong');};
 if(done)return <div className="wrap"><h1>Order placed</h1><p>Order number: <strong>{done.orderId}</strong></p>
  <p>Total: {formatPrice(done.totalInr,currency)}</p>{done.demoMode&&<p className="notice">Payment demonstration mode: no real payment was taken. Live Razorpay activates when live merchant keys are added.</p>}
  <p>Track it anytime from the Account page with your email and order number.</p></div>;
 return <div className="wrap"><h1>Guest Checkout</h1>
 <p className="notice">Payment demonstration mode until live merchant keys are added. No card details are collected or stored here; live payment runs on Razorpay (India) / Stripe (UAE) secure hosted flows.</p>
 {lines.map(({c,p})=><p key={c.productId+c.size}>{p.name} · Size {c.size} × {c.qty} — {formatPrice(p.priceInr*c.qty,currency)}</p>)}
 <p>Shipping: {shipping===0?'Free':formatPrice(shipping,currency)} · Total: <strong>{formatPrice(subtotal-Math.round(subtotal*discount/100)+shipping,currency)}</strong></p>
 <form className="stack" onSubmit={submit}>
 <label>Full name<input name="name" required autoComplete="name" placeholder="Full name"/></label>
 <label>Email<input name="email" type="email" required autoComplete="email" placeholder="you@example.com"/></label>
 <label>Phone / WhatsApp<input name="phone" required inputMode="tel" autoComplete="tel" placeholder="10-digit mobile"/></label>
 <label>Address<input name="address" required autoComplete="street-address" placeholder="House, street, area"/></label>
 <label>City<input name="city" required autoComplete="address-level2" placeholder="City"/></label>
 {currency==='AED'?<><p><strong>UAE checkout:</strong> Cards / Apple Pay via Stripe hosted checkout (demo mode, no card fields here). Shipping via DHL / Aramex.</p>
 <input type="hidden" name="country" value="United Arab Emirates"/></>
 :<><input type="hidden" name="country" value="India"/>
 <label><input type="radio" name="payment" value="razorpay" defaultChecked/> UPI / Cards / Netbanking (Razorpay)</label>
 <label><input type="radio" name="payment" value="cod"/> Cash on Delivery</label></>}
 <label className="row"><input type="checkbox" name="save"/> Save details for next time (this device only)</label>
 {err&&<p className="lowstock" role="alert">{err}</p>}
 <button className="btn" disabled={lines.length===0}>Place Order</button></form></div>;}
