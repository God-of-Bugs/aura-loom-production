'use client';
import {useEffect,useRef,useState} from 'react'; import Link from 'next/link'; import Image from 'next/image';
import {track} from '@/lib/analytics';
import {PRODUCTS,formatPrice} from '@/lib/products';
import {useStore} from '@/components/StoreProvider';
import PriceBreakup,{bagTotals} from '@/components/PriceBreakup';
import EmptyState from '@/components/EmptyState';

/* Checkout (redesign plan §3.7): clear sections, sticky order summary
   with the same PriceBreakup as the bag drawer, inline validation,
   guest-first, demo label prominent. Order API contract unchanged —
   PIN/state are composed into the address string it already accepts. */
const FIELDS=['name','email','phone','address','city','state','pin'] as const;
type Field=typeof FIELDS[number];

export default function Checkout(){
 const{cart,clear,currency,ready,promo,applyPromo,clearPromo}=useStore();
 const[err,setErr]=useState('');const[busy,setBusy]=useState(false);
 const[code,setCode]=useState('');const[promoMsg,setPromoMsg]=useState('');
 const[errors,setErrors]=useState<Partial<Record<Field,string>>>({});
 const formRef=useRef<HTMLFormElement>(null);
 const india=currency!=='AED';

 useEffect(()=>{track('InitiateCheckout',{currency});
  try{const saved=JSON.parse(localStorage.getItem('al_saved_details')||'null');
   if(saved)for(const k of FIELDS){
    const el=document.querySelector(`[name="${k}"]`) as HTMLInputElement|null;
    if(el)el.value=saved[k]||'';}}catch{}},[currency]);

 const lines=cart.map(c=>({c,p:PRODUCTS.find(x=>x.id===c.productId)!})).filter(x=>x.p);
 const subtotal=lines.reduce((a,x)=>a+x.p.priceInr*x.c.qty,0);
 const units=lines.reduce((a,x)=>a+x.c.qty,0); /* units, not lines — matches bag badge */
 const{discount,total}=bagTotals(subtotal,promo?.percent||0);

 const validate=(f:FormData)=>{
  const e:Partial<Record<Field,string>>={};
  const v=(k:Field)=>String(f.get(k)||'').trim();
  if(!v('name'))e.name='Please enter your full name.';
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v('email')))e.email='Please enter a valid email.';
  if(v('phone').replace(/\D/g,'').length<10)e.phone='Please enter a 10-digit mobile number.';
  if(!v('address'))e.address='Please enter your address.';
  if(!v('city'))e.city='Please enter your city.';
  if(india&&!/^\d{6}$/.test(v('pin')))e.pin='Please enter a 6-digit PIN code.';
  return e;};

 const submit=async(ev:any)=>{ev.preventDefault();
  if(lines.length===0){setErr('Your bag is empty.');return;}
  const f=new FormData(ev.target);
  const e=validate(f);setErrors(e);
  const first=FIELDS.find(k=>e[k]);
  if(first){setErr('Please fix the highlighted fields.');
   formRef.current?.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus();
   return;}
  setBusy(true);setErr('');
  const address=[f.get('address'),f.get('state'),f.get('pin')]
   .map(x=>String(x||'').trim()).filter(Boolean).join(', ');
  if(f.get('save'))localStorage.setItem('al_saved_details',JSON.stringify(
   Object.fromEntries(FIELDS.map(k=>[k,f.get(k)]))));
  try{const ctrl=new AbortController();const t=setTimeout(()=>ctrl.abort(),15000);
   const r=await fetch('/api/orders',{method:'POST',
    headers:{'Content-Type':'application/json'},signal:ctrl.signal,
    body:JSON.stringify({
     customer:{name:f.get('name'),email:f.get('email'),phone:f.get('phone'),
      address,city:f.get('city'),
      country:india?'India':'United Arab Emirates'},
     items:cart,payment:india?f.get('payment'):'stripe',
     promoCode:promo?.code,currency})});
   clearTimeout(t);const d=await r.json().catch(()=>({}));
   if(d.ok){sessionStorage.setItem('al_last_order',JSON.stringify(d));
    clear();window.location.href='/order-confirmation';}
   else setErr(d.error||'Something went wrong. Please try again.');
  }catch{setErr('Could not place the order just now. Check your connection and try again.');}
  finally{setBusy(false);}};

 if(!ready)return <div className="wrap"><h1>Guest Checkout</h1>
  <p className="muted">Loading your bag…</p></div>;
 if(lines.length===0)return <div className="wrap"><h1>Guest Checkout</h1>
  <EmptyState title="Your bag is empty"
   body="Add something you love, then come back to checkout."
   chips={[{label:'Continue Shopping',href:'/shop'}]}/></div>;

 const field=(k:Field,label:string,props:any={})=>(
  <label>{label}
   <input name={k} aria-invalid={!!errors[k]}
    aria-describedby={errors[k]?'err-'+k:undefined}
    onBlur={()=>{if(formRef.current)
     setErrors(validate(new FormData(formRef.current)));}}
    {...props}/>
   {errors[k]&&<span className="field-err" id={'err-'+k} role="alert">{errors[k]}</span>}
  </label>);

 const promoBlock=<>
  {promo
   ?<p className="row"><span>{promo.code} applied: {promo.percent}% off
      (−{formatPrice(discount,currency)})</span>
     <button type="button" className="linkbtn"
      onClick={()=>{clearPromo();setPromoMsg('');}}>Remove promo</button></p>
   :<div className="row promo-row">
     <input aria-label="Promo code" placeholder="Promo code (try AURA10)"
      value={code} onChange={e=>setCode(e.target.value)}/>
     <button type="button" className="btn ghost" disabled={!code.trim()}
      onClick={async()=>{const ok=await applyPromo(code);
       setPromoMsg(ok?'Promo applied':'Promo not valid');}}>Apply</button></div>}
  {promoMsg&&<p className="muted" role="status">{promoMsg}</p>}
 </>;

 const summary=<>
  <h2 className="summary-title">Order Summary</h2>
  {lines.map(({c,p})=><div key={c.productId+c.size} className="summary-line">
   <Image src={p.image} alt="" width={96} height={108} sizes="48px" loading="lazy" style={{objectPosition:p.focal||'center'}}/>
   <div><strong>{p.name}</strong>
    <p className="muted">Size {c.size} × {c.qty}</p></div>
   <span>{formatPrice(p.priceInr*c.qty,currency)}</span></div>)}
  {promoBlock}
  <PriceBreakup subtotal={subtotal} promoCode={promo?.code}
   promoPercent={promo?.percent||0} currency={currency}/>
 </>;

 return <div className="wrap"><h1>Guest Checkout</h1>
 <p className="notice"><strong>Demo checkout — no real payment is taken.</strong>
  {' '}No card details are collected or stored here; live payment will run on
  Razorpay (India) / Stripe (UAE) secure hosted flows.</p>

 <details className="summary-mobile">
  <summary>Order summary · {formatPrice(total,currency)}</summary>
  <div className="summary-box">{summary}</div>
 </details>

 <div className="checkout-layout">
 <form ref={formRef} className="stack checkout-form" onSubmit={submit} noValidate>
  <section className="co-section" aria-labelledby="co-contact">
   <h2 id="co-contact"><span className="co-step">1</span> Contact</h2>
   {field('name','Full name',{autoComplete:'name',placeholder:'Full name'})}
   {field('email','Email',{type:'email',autoComplete:'email',placeholder:'you@example.com'})}
   {field('phone','Phone / WhatsApp',{inputMode:'tel',autoComplete:'tel',placeholder:'10-digit mobile'})}
  </section>

  <section className="co-section" aria-labelledby="co-address">
   <h2 id="co-address"><span className="co-step">2</span> Delivery Address</h2>
   {field('address','Address',{autoComplete:'street-address',placeholder:'House, street, area'})}
   <div className="co-grid2">
    {field('city','City',{autoComplete:'address-level2',placeholder:'City'})}
    {india&&field('state','State',{autoComplete:'address-level1',placeholder:'State'})}
   </div>
   {india&&<div className="co-grid2">
    {field('pin','PIN code',{inputMode:'numeric',autoComplete:'postal-code',
     placeholder:'6-digit PIN',maxLength:6})}
   </div>}
   <label className="checkline"><input type="checkbox" name="save"/>
    Save details for next time (this device only)</label>
  </section>

  <section className="co-section" aria-labelledby="co-payment">
   <h2 id="co-payment"><span className="co-step">3</span> Payment</h2>
   {india
    ?<fieldset className="payopts"><legend className="sr-only">Payment method</legend>
      <label className="checkline paycard">
       <input type="radio" name="payment" value="razorpay" defaultChecked/>
       <span><strong>UPI / Cards / Netbanking</strong>
        <span className="muted"> via Razorpay hosted checkout (demo — no card fields here)</span></span></label>
      <label className="checkline paycard">
       <input type="radio" name="payment" value="cod"/>
       <span><strong>Cash on Delivery</strong>
        <span className="muted"> pay when your order arrives</span></span></label>
     </fieldset>
    :<p><strong>Cards / Apple Pay</strong> via Stripe hosted checkout
      (demo mode, no card fields here). Shipping via DHL / Aramex.</p>}
  </section>

  <section className="co-section" aria-labelledby="co-review">
   <h2 id="co-review"><span className="co-step">4</span> Review &amp; Place Order</h2>
   <p className="muted">{units+' '+(units===1?'item':'items')+' ·'}
    {' '}To pay <strong>{formatPrice(total,currency)}</strong>
    {discount>0?' · you save '+formatPrice(discount,currency):''}</p>
   {err&&<p className="lowstock" role="alert">{err}</p>}
   <button className="btn co-place" disabled={busy}>
    {busy?'Placing order…':'Place Order · '+formatPrice(total,currency)}</button>
   <p className="muted">Demo checkout — placing this order takes no real payment.</p>
  </section>
 </form>

 <aside className="summary-box summary-side" aria-label="Order summary">{summary}</aside>
 </div></div>;
}
