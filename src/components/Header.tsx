'use client';
import Link from 'next/link'; import Image from 'next/image'; import {useEffect,useState} from 'react'; import {useStore} from './StoreProvider';
import {ACTIVE_CURRENCIES} from '@/lib/products';
const MENU:{label:string;href:string;subs:string[]}[]=[
 {label:'Women',href:'/category/women',subs:['Dresses','Linen Co-ords','Blazers','Tops','Trousers']},
 {label:'Men',href:'/category/men',subs:['Overshirts','Linen Shirts','Relaxed Trousers','Knitwear']},
 {label:'Essentials',href:'/category/essentials',subs:['Tees','Hoodies','Sets']},
 {label:'Accessories',href:'/category/accessories',subs:['Bags','Scarves','Belts','Caps']}];
export default function Header({announcement}:{announcement?:string}){const{cart,currency,setCurrency,setCartOpen}=useStore();const[open,setOpen]=useState<string|null>(null);const[menu,setMenu]=useState(false);const[search,setSearch]=useState('');
 const count=cart.reduce((a,c)=>a+c.qty,0);
 const close=()=>{setMenu(false);setOpen(null);};
 useEffect(()=>{const h=(e:KeyboardEvent)=>{if(e.key==='Escape')close();};window.addEventListener('keydown',h);return()=>window.removeEventListener('keydown',h);},[]);
 return <><div className="announce"><span>{announcement||'Free Express Shipping on orders above ₹2,999'}</span>
 <span className="region-switch" role="group" aria-label="Region and currency">
 <button aria-pressed={currency==='INR'} onClick={()=>setCurrency('INR')}>IN ₹</button>
 <button aria-pressed={currency==='AED'} onClick={()=>setCurrency('AED')}>AE AED</button></span></div>
 <header className="header">
 <button className="menu-btn" aria-label={menu?'Close menu':'Open menu'} aria-expanded={menu} onClick={()=>setMenu(!menu)}>{menu?'✕':'☰'}</button>
 <Link href="/" className="logo" onClick={close}>AURA &amp; LOOM</Link>
 <nav className={'nav'+(menu?' open':'')} aria-label="Main">{MENU.map(m=><div key={m.label} className="navitem" onMouseEnter={()=>setOpen(m.label)} onMouseLeave={()=>setOpen(null)}>
  <Link href={m.href} prefetch={false} onClick={close}>{m.label}</Link>
  {open===m.label&&<div className="mega"><div>{m.subs.map(s=><Link key={s} href={'/shop?category='+m.href.split('/').pop()+'&sub='+encodeURIComponent(s)} prefetch={false} onClick={close}>{s}</Link>)}</div>
  <Image src={m.label==='Men'?'/images/men.webp':'/images/women.webp'} alt={m.label+' campaign'} width={140} height={170} sizes="140px"/></div>}</div>)}
  <Link href="/pages/our-craft" prefetch={false} onClick={close}>Our Craft</Link><Link href="/stores" prefetch={false} onClick={close}>Stores</Link>
  <div className="mobile-tools">
   <form action="/search" role="search"><input name="q" placeholder="Search products" aria-label="Search products"/></form>
   <select aria-label="Currency" value={currency} onChange={e=>setCurrency(e.target.value as any)}>{ACTIVE_CURRENCIES.map(c=><option key={c} value={c}>{c}</option>)}</select>
   <Link href="/wishlist" prefetch={false} onClick={close}>Wishlist</Link><Link href="/account" prefetch={false} onClick={close}>Account</Link>
  </div>
 </nav>
 <div className="hactions">
  <form action="/search" role="search"><input name="q" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search" aria-label="Search products"/></form>
  <select aria-label="Currency" value={currency} onChange={e=>setCurrency(e.target.value as any)}>{ACTIVE_CURRENCIES.map(c=><option key={c} value={c}>{c}</option>)}</select>
  <Link href="/wishlist" prefetch={false} aria-label="Wishlist">Wishlist</Link><Link href="/account" prefetch={false}>Account</Link>
  <button className="bagbtn" aria-label={'Open bag, '+count+' items'} onClick={()=>setCartOpen(true)}><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M5 8h14l-1.2 12.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8L5 8Z"/><path d="M8.5 10V6.5a3.5 3.5 0 0 1 7 0V10"/></svg><span className="baglabel">Bag</span>{count>0&&<span className="bagbadge">{count}</span>}</button>
 </div></header></>;}
