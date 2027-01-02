'use client';
import Link from 'next/link'; import Image from 'next/image'; import {useEffect,useRef,useState} from 'react';
import {usePathname} from 'next/navigation'; import {useStore} from './StoreProvider';
import {formatPrice,FREE_SHIPPING_INR} from '@/lib/products';
import SearchBox from './SearchBox';
import ThemeToggle from './ThemeToggle';
const MENU:{label:string;href:string;subs:string[]}[]=[
 {label:'Women',href:'/category/women',subs:['Dresses','Linen Co-ords','Blazers','Tops','Trousers']},
 {label:'Men',href:'/category/men',subs:['Overshirts','Linen Shirts','Relaxed Trousers','Knitwear']},
 {label:'Essentials',href:'/category/essentials',subs:['Tees','Hoodies','Sets']},
 {label:'Accessories',href:'/category/accessories',subs:['Bags','Scarves','Belts','Caps']}];
const heart=<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M12 20.5C7 16.5 3.5 13.3 3.5 9.6 3.5 7 5.4 5 7.8 5c1.7 0 3.2.9 4.2 2.3C13 5.9 14.5 5 16.2 5c2.4 0 4.3 2 4.3 4.6 0 3.7-3.5 6.9-8.5 10.9Z"/></svg>;
const person=<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><circle cx="12" cy="8" r="3.6"/><path d="M5 20c1.2-3.4 3.8-5 7-5s5.8 1.6 7 5"/></svg>;
const bagIcon=<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M5 8h14l-1.2 12.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8L5 8Z"/><path d="M8.5 10V6.5a3.5 3.5 0 0 1 7 0V10"/></svg>;
export default function Header({announcement}:{announcement?:string}){
 const{cart,wishlist,currency,setCurrency,setCartOpen,ready}=useStore();
 const[open,setOpen]=useState<string|null>(null);const[menu,setMenu]=useState(false);
 const[shrunk,setShrunk]=useState(false);const headerRef=useRef<HTMLElement>(null);
 useEffect(()=>{ /* shrink slightly on scroll; publish real header height
   so the PLP sticky toolbar always sits flush under it */
  const onScroll=()=>setShrunk(window.scrollY>28);
  onScroll();window.addEventListener('scroll',onScroll,{passive:true});
  const el=headerRef.current;let ro:ResizeObserver|undefined;
  if(el&&'ResizeObserver'in window){ro=new ResizeObserver(()=>{
   const h=el.offsetHeight+'px';
   document.documentElement.style.setProperty('--header-h',h);
   document.documentElement.style.setProperty('--header-h-m',h);});
   ro.observe(el);}
  return()=>{window.removeEventListener('scroll',onScroll);ro?.disconnect();};
 },[]);
 const pathname=usePathname()||'/';
 const count=cart.reduce((a,c)=>a+c.qty,0);
 const close=()=>{setMenu(false);setOpen(null);};
 useEffect(()=>{const h=(e:KeyboardEvent)=>{if(e.key==='Escape')close();};
  window.addEventListener('keydown',h);return()=>window.removeEventListener('keydown',h);},[]);
 const announceText=(announcement||'Free Express Shipping on orders above ₹2,999')
  .replace('₹2,999',formatPrice(FREE_SHIPPING_INR,currency));
 return <><div className="announce"><span>{announceText}</span>
 <span className="region-switch" role="group" aria-label="Region and currency">
 <button aria-pressed={currency==='INR'} onClick={()=>setCurrency('INR')}>IN ₹</button>
 <button aria-pressed={currency==='AED'} onClick={()=>setCurrency('AED')}>AE AED</button></span></div>
 <header ref={headerRef} className={'header'+(shrunk?' header-shrink':'')}>
  <div className="header-main">
   <button className="menu-btn" aria-label={menu?'Close menu':'Open menu'}
    aria-expanded={menu} onClick={()=>setMenu(!menu)}>{menu?'✕':'☰'}</button>
   <Link href="/" className="logo" onClick={close}>AURA &amp; LOOM</Link>
   <SearchBox cls="header-search"/>
   <div className="hactions">
    <ThemeToggle/>
    <Link href="/wishlist" className="haction"
     aria-label={ready?'Wishlist, '+wishlist.length+' items':'Wishlist'}>{heart}
     <span className="haction-label">Wishlist</span>
     {/* Badge only after store hydration (ready) so the count never
         flashes 0/absent-then-wrong on load; badge is absolutely
         positioned, so appearing causes no layout shift. */}
     {ready&&wishlist.length>0&&<span className="bagbadge">{wishlist.length}</span>}</Link>
    <Link href="/account" className="haction">{person}
     <span className="haction-label">Account</span></Link>
    <button className="bagbtn haction"
     aria-label={ready?'Open bag, '+count+' items':'Open bag'}
     onClick={()=>setCartOpen(true)}>{bagIcon}
     <span className="haction-label">Bag</span>
     {ready&&count>0&&<span className="bagbadge">{count}</span>}</button>
   </div>
  </div>
  <SearchBox cls="mobile-search"/>
  <nav className={'nav'+(menu?' open':'')} aria-label="Main">
   {MENU.map(m=><div key={m.label} className="navitem"
     onMouseEnter={()=>setOpen(m.label)} onMouseLeave={()=>setOpen(null)}>
    <Link href={m.href} onClick={close}
     className={pathname===m.href?'nav-on':undefined}
     aria-current={pathname===m.href?'page':undefined}>{m.label}</Link>
    {open===m.label&&<div className="mega"><div>
     {m.subs.map(s=><Link key={s} onClick={close}
      href={'/shop?category='+m.href.split('/').pop()+'&sub='+encodeURIComponent(s)}>{s}</Link>)}
     </div>
     <Image src={m.label==='Men'?'/images/men.webp':'/images/women.webp'}
      alt={m.label+' campaign'} width={140} height={170} sizes="140px"/></div>}
   </div>)}
   <Link href="/shop" onClick={close}
    className={pathname==='/shop'?'nav-on':undefined}>Shop All</Link>
   <Link href="/pages/our-craft" onClick={close}>Our Craft</Link>
   <Link href="/stores" onClick={close}>Stores</Link>
   <div className="mobile-tools">
    <Link href="/wishlist" onClick={close}>Wishlist</Link>
    <Link href="/account" onClick={close}>Account</Link>
   </div>
  </nav>
 </header></>;}
