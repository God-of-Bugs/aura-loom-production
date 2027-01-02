'use client';
import {useEffect,useState} from 'react'; import Link from 'next/link';
import {track} from '@/lib/analytics';
import {PRODUCTS,formatPrice,FREE_SHIPPING_INR} from '@/lib/products';
import {useStore} from '@/components/StoreProvider';
export default function Checkout(){
 const{cart,clear,currency,ready,promo,applyPromo,clearPromo}=useStore();
 const[err,setErr]=useState('');const[busy,setBusy]=useState(false);
 const[code,setCode]=useState('');const[promoMsg,setPromoMsg]=useState('');
 useEffect(()=>{track('InitiateCheckout',{currency});
  try{const saved=JSON.parse(localStorage.getItem('al_saved_details')||'null');
   if(saved){for(const k of ['name','email','phone','address','city']){
    const el=document.querySelector(`[name="${k}"]`) as HTMLInputElement|null;
    if(el)el.value=saved[k]||'';}}}catch{}},[currency]);
 const lines=cart.map(c=>({c,p:PRODUCTS.find(x=>x.id===c.productId)!})).filter(x=>x.p);
 const subtotal=lines.reduce((a,x)=>a+x.p.priceInr*x.c.qty,0);
 const discount=promo?Math.round(subtotal*promo.percent/100):0;
 const shipping=subtotal>=FREE_SHIPPING_INR?0:199;
 const submit=async(e:any)=>{e.preventDefault();
  if(lines.length===0){setErr('Your bag is empty.');return;}
  setBusy(true);setErr('');const f=new FormData(e.target);
  if(f.get('save'))localStorage.setItem('al_saved_details',JSON.stringify({
   name:f.get('name'),email:f.get('email'),phone:f.get('phone'),
   address:f.get('address'),city:f.get('city')}));
  try{const ctrl=new AbortController();const t=setTimeout(()=>ctrl.abort(),15000);
   const r=await fetch('/api/orders',{method:'POST',
    headers:{'Content-Type':'application/json'},signal:ctrl.signal,
    body:JSON.stringify({
     customer:{name:f.get('name'),email:f.get('email'),phone:f.get('phone'),
      address:f.get('address'),city:f.get('city'),country:f.get('country')},
     items:cart,payment:currency==='AED'?'stripe':f.get('payment'),
     promoCode:promo?.code,currency})});
   clearTimeout(t);const d=await r.json().catch(()=>({}));
   if(d.ok){sessionStorage.setItem('al_last_order',JSON.stringify(d));
    clear();window.location.href='/order-confirmation';}
   else setErr(d.error||'Something went wrong. Please try again.');
  }catch{setErr('Could not place the order just now. Check your connection and try again.');}
  finally{setBusy(false);}};
 if(!ready)return <div className="wrap"><h1>Guest Checkout</h1><p className="muted">Loading your bag…</p></div>;
 if(lines.length===0)return <div className="wrap"><h1>Guest Checkout</h1>
  <div className="empty"><p>Your bag is empty.</p>
  <p className="muted">Add something you love, then come back to checkout.</p>
  <Link className="btn" href="/shop">Continue Shopping</Link></div></div>;
 return <div className="wrap"><h1>Guest Checkout</h1>
 <p className="notice">Payment demonstration mode until live merchant keys are added. No card details are collected or stored here; live payment runs on Razorpay (India) / Stripe (UAE) secure hosted flows.</p>
 {lines.map(({c,p})=><p key={c.productId+c.size}>{p.name} · Size {c.size} × {c.qty} — {formatPrice(p.priceInr*c.qty,currency)}</p>)}
 {promo?<p className="row" style={{maxWidth:560}}>
   <span>{promo.code} applied: {promo.percent}% off (−{formatPrice(discount,currency)})</span>
   <button type="button" className="linkbtn" onClick={()=>{clearPromo();setPromoMsg('');}}>Remove promo</button></p>
 :<div className="row" style={{maxWidth:560}}>
   <input aria-label="Promo code" placeholder="Promo code (try AURA10)" value={code}
    onChange={e=>setCode(e.target.value)} style={{flex:1}}/>
   <button type="button" className="btn ghost" disabled={!code.trim()}
    onClick={async()=>{const ok=await applyPromo(code);
     setPromoMsg(ok?'Promo applied':'Promo not valid');}}>Apply</button></div>}
 {promoMsg&&<p className="muted" role="status">{promoMsg}</p>}
 <p>Shipping: {shipping===0?'Free':formatPrice(shipping,currency)} · Total: <strong>{formatPrice(subtotal-discount+shipping,currency)}</strong></p>
 <form className="stack" onSubmit={submit}>
 <label>Full name<input name="name" required autoComplete="name" placeholder="Full name"/></label>
 <label>Email<input name="email" type="email" required autoComplete="email" placeholder="you@example.com"/></label>
 <label>Phone / WhatsApp<input name="phone" required inputMode="tel" autoComplete="tel" placeholder="10-digit mobile"/></label>
 <label>Address<input name="address" required autoComplete="street-address" placeholder="House, street, area"/></label>
 <label>City<input name="city" required autoComplete="address-level2" placeholder="City"/></label>
 {currency==='AED'?<><p><strong>UAE checkout:</strong> Cards / Apple Pay via Stripe hosted checkout (demo mode, no card fields here). Shipping via DHL / Aramex.</p>
 <input type="hidden" name="country" value="United Arab Emirates"/></>
 :<><input type="hidden" name="country" value="India"/>
 <fieldset className="payopts"><legend>Payment</legend>
 <label className="checkline"><input type="radio" name="payment" value="razorpay" defaultChecked/> UPI / Cards / Netbanking (Razorpay)</label>
 <label className="checkline"><input type="radio" name="payment" value="cod"/> Cash on Delivery</label>
 </fieldset></>}
 <label className="checkline"><input type="checkbox" name="save"/> Save details for next time (this device only)</label>
 {err&&<p className="lowstock" role="alert">{err}</p>}
 <button className="btn" disabled={busy}>{busy?'Placing order…':'Place Order'}</button></form></div>;}
