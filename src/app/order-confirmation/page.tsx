'use client';
import {useEffect,useState} from 'react'; import Link from 'next/link'; import {formatPrice} from '@/lib/products'; import {useStore} from '@/components/StoreProvider'; import {track} from '@/lib/analytics';
export default function Confirmation(){const{currency}=useStore();const[o,setO]=useState<any>(null);
 useEffect(()=>{try{const d=JSON.parse(sessionStorage.getItem('al_last_order')||'null');setO(d);if(d&&!sessionStorage.getItem('al_purchase_sent')){track('Purchase',{transaction_id:d.orderId,value:d.totalInr,currency:'INR'});sessionStorage.setItem('al_purchase_sent','1');const hist=JSON.parse(localStorage.getItem('al_order_history')||'[]');hist.unshift({orderId:d.orderId,totalInr:d.totalInr,createdAt:d.createdAt,status:d.status});localStorage.setItem('al_order_history',JSON.stringify(hist.slice(0,20)));}}catch{}},[]);
 if(!o)return <div className="wrap"><h1>No recent order</h1><p className="muted">Place an order and its confirmation will appear here.</p>
 <Link className="btn" href="/shop">Continue shopping</Link></div>;
 return <div className="wrap"><h1>Thank you — order placed</h1>
 <p>Order number <strong>{o.orderId}</strong> · {o.status} · {new Date(o.createdAt).toLocaleString('en-IN')}</p>
 <div className="summary">{o.items.map((i:any)=><p key={i.productId+i.size} className="row"><span>{i.name} · Size {i.size} × {i.qty}</span><span>{formatPrice(i.priceInr*i.qty,currency)}</span></p>)}
 {o.discount>0&&<p className="row"><span>Promo discount</span><span>−{formatPrice(o.discount,currency)}</span></p>}
 <p className="row"><span>Shipping</span><span>{o.shipping===0?'Free':formatPrice(o.shipping,currency)}</span></p>
 <p className="row"><strong>Total</strong><strong>{formatPrice(o.totalInr,currency)}</strong></p></div>
 <p>{o.payment==='cod'?'Pay in cash or UPI when your order arrives.':o.payment==='stripe'?'Payment via Stripe secure checkout.':'Payment via Razorpay secure checkout.'}</p>
 {o.demoMode&&<p className="notice">Payment demonstration mode: no real payment was taken. Live Razorpay activates when live merchant keys are added.</p>}
 <p className="muted">Estimated delivery 3–5 business days (India), 5–8 (UAE). Track anytime with your email and order number.</p>
 <p className="row"><Link className="btn" href="/account">Track Order</Link><Link className="btn ghost" href="/shop">Continue Shopping</Link></p></div>;}
