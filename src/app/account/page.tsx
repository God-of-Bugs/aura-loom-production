'use client';
import {useEffect,useState} from 'react'; import Link from 'next/link';
import {useStore} from '@/components/StoreProvider';
export default function Account(){const{wishlist}=useStore();const[order,setOrder]=useState<any>(null);const[msg,setMsg]=useState('');const[history,setHistory]=useState<any[]>([]);const[addresses,setAddresses]=useState<any[]>([]);const[rmsg,setRmsg]=useState('');
 useEffect(()=>{try{setHistory(JSON.parse(localStorage.getItem('al_order_history')||'[]'));setAddresses(JSON.parse(localStorage.getItem('al_addresses')||'[]'));}catch{}},[]);
 const saveAddr=(e:any)=>{e.preventDefault();const f=new FormData(e.target);const a={label:f.get('label'),address:f.get('address'),city:f.get('city'),pin:f.get('pin')};const n=[...addresses,a];setAddresses(n);localStorage.setItem('al_addresses',JSON.stringify(n));e.target.reset();};
 const delAddr=(i:number)=>{const n=addresses.filter((_,x)=>x!==i);setAddresses(n);localStorage.setItem('al_addresses',JSON.stringify(n));};
 const requestReturn=async(e:any)=>{e.preventDefault();const f=new FormData(e.target);
  const r=await fetch('/api/returns',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:f.get('email'),orderId:f.get('orderId'),type:f.get('type'),reason:f.get('reason'),size:f.get('size')})});
  const d=await r.json();setRmsg(d.ok?'Request received: '+d.returnId+'. We will email pickup details within one business day.':(d.error||'Something went wrong'));};
 const track=async(e:any)=>{e.preventDefault();const f=new FormData(e.target);
  const r=await fetch('/api/orders/track',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:f.get('email'),orderId:f.get('orderId')})});
  const d=await r.json(); if(d.ok){setOrder(d.order);setMsg('');}else{setOrder(null);setMsg('No order found for that email and order number.');}};
 return <div className="wrap"><h1>My Account</h1><p className="muted">Guest checkout is always available — no login needed. Track an order, or request a return/exchange below.</p>
 <nav className="acct-cards" aria-label="Account sections">
  <a href="#track"><strong>Track Order</strong><span>Where is my parcel?</span></a>
  <a href="#history"><strong>Order History</strong><span>{history.length} on this device</span></a>
  <a href="#returns"><strong>Returns / Exchange</strong><span>Within 15 days of delivery</span></a>
  <a href="#addresses"><strong>Saved Addresses</strong><span>{addresses.length} saved</span></a>
  <Link href="/wishlist"><strong>Wishlist</strong><span>{wishlist.length} saved {wishlist.length===1?'piece':'pieces'}</span></Link>
 </nav>
 <section className="acct-card" id="track"><h2>Track Order</h2><form className="stack" onSubmit={track}><input name="email" aria-label="Email used at checkout" type="email" required placeholder="Email used at checkout"/>
 <input name="orderId" aria-label="Order number" required placeholder="Order number (e.g. AL-1001)"/><button className="btn">Track</button></form>
 {msg&&<p className="lowstock" role="alert">{msg}</p>}
 {order&&<div><p>Order <strong>{order.id}</strong> — status: <strong>{order.status}</strong></p>
 <p>{order.items.map((i:any)=>i.name+' (Size '+i.size+') × '+i.qty).join(', ')}</p>
 <ol className="timeline">{['Placed','Packed','Shipped','Delivered'].map(st=><li key={st} className={['Placed','Packed','Shipped','Delivered'].indexOf(st)<=[ 'Placed','Packed','Shipped','Delivered'].findIndex(x=>order.status.startsWith(x))?'done':''}>{st}</li>)}</ol>
 <p className="muted">Placed {order.createdAt?new Date(order.createdAt).toLocaleString('en-IN'):''}{order.city?' · delivering to '+order.city+', '+order.country:''}</p>
 <p className="muted">Returns/exchanges: within 15 days of delivery, reply to your order email or WhatsApp us with the order number.</p></div>}
 </section>
 <section className="acct-card" id="history"><h2>Order History</h2>{history.length===0?<p className="muted">Orders placed on this device will appear here.</p>:
 history.map((h:any)=><p key={h.orderId} className="row"><span><strong>{h.orderId}</strong> · {h.status}</span><span>₹{Number(h.totalInr).toLocaleString('en-IN')} · {new Date(h.createdAt).toLocaleDateString('en-IN')}</span></p>)}
 </section>
 <section className="acct-card" id="returns"><h2>Return / Exchange</h2><p className="muted">Within 15 days of delivery, unworn with tags.</p>
 <form className="stack" onSubmit={requestReturn}>
 <input name="email" aria-label="Email used at checkout" type="email" required placeholder="Email used at checkout"/>
 <input name="orderId" aria-label="Order number" required placeholder="Order number (e.g. AL-1001)"/>
 <select name="type" aria-label="Request type"><option value="return">Return</option><option value="exchange">Size exchange</option></select>
 <input name="size" aria-label="New size, exchange only" placeholder="New size (exchange only)"/>
 <textarea name="reason" aria-label="Reason for return or exchange" required placeholder="Reason" rows={3}/>
 <button className="btn">Request Return / Exchange</button></form>
 {rmsg&&<p role="status">{rmsg}</p>}
 </section>
 <section className="acct-card" id="addresses"><h2>Saved Addresses</h2>{addresses.map((a:any,i:number)=><p key={i} className="row"><span><strong>{a.label}</strong> — {a.address}, {a.city} {a.pin}</span><button className="linkbtn" onClick={()=>delAddr(i)}>Remove</button></p>)}
 <form className="stack" onSubmit={saveAddr}><input name="label" aria-label="Address label" required placeholder="Label (Home / Work)"/>
 <input name="address" aria-label="House, street, area" required placeholder="House, street, area"/><input name="city" aria-label="City" required placeholder="City"/>
 <input name="pin" aria-label="PIN code" placeholder="PIN code"/><button className="btn ghost">Save Address</button></form>
 </section>
 <section className="acct-card"><h2>Wishlist</h2><p className="muted">{wishlist.length} saved {wishlist.length===1?'piece':'pieces'} on this device.</p><p><Link className="btn ghost" href="/wishlist">View Wishlist</Link></p></section>
 <p className="muted">History, addresses and wishlist are saved on this device in preview; full accounts activate with the production database.</p></div>;}
