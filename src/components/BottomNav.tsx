'use client';
import Link from 'next/link'; import {usePathname} from 'next/navigation';
import {useStore} from './StoreProvider';
const ico=(d:React.ReactNode)=><svg width="22" height="22" viewBox="0 0 24 24" fill="none"
 stroke="currentColor" strokeWidth="1.6" aria-hidden="true">{d}</svg>;
const HOME=ico(<><path d="m4 11 8-7 8 7"/><path d="M6 9.5V20h12V9.5"/></>);
const SHOP=ico(<><rect x="4" y="4" width="7" height="7"/><rect x="13" y="4" width="7" height="7"/><rect x="4" y="13" width="7" height="7"/><rect x="13" y="13" width="7" height="7"/></>);
const SEARCH=ico(<><circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/></>);
const HEART=ico(<path d="M12 20.5C7 16.5 3.5 13.3 3.5 9.6 3.5 7 5.4 5 7.8 5c1.7 0 3.2.9 4.2 2.3C13 5.9 14.5 5 16.2 5c2.4 0 4.3 2 4.3 4.6 0 3.7-3.5 6.9-8.5 10.9Z"/>);
const BAG=ico(<><path d="M5 8h14l-1.2 12.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8L5 8Z"/><path d="M8.5 10V6.5a3.5 3.5 0 0 1 7 0V10"/></>);
// Mobile thumb navigation (≤820px via CSS). Hidden where another sticky
// bar owns the bottom edge: PDP buy bar, checkout, admin.
export default function BottomNav(){
 const pathname=usePathname()||'/';
 const{cart,wishlist,setCartOpen,ready}=useStore();
 if(pathname.startsWith('/product/')||pathname.startsWith('/checkout')
  ||pathname.startsWith('/admin'))return null;
 const count=cart.reduce((a,c)=>a+c.qty,0);
 const item=(href:string,label:string,icon:React.ReactNode,badge=0)=>{
  const on=href==='/'?pathname==='/':pathname.startsWith(href);
  return <Link href={href} className={'bnav-item'+(on?' on':'')}
   aria-current={on?'page':undefined}
   aria-label={ready&&badge>0?label+', '+badge+' items':label}>
   <span className="bnav-ico">{icon}
    {ready&&badge>0&&<span className="bagbadge">{badge}</span>}</span>
   <span>{label}</span></Link>;};
 return <nav className="bottomnav" aria-label="Primary">
  {item('/','Home',HOME)}
  {item('/shop','Shop',SHOP)}
  {item('/search','Search',SEARCH)}
  {item('/wishlist','Wishlist',HEART,wishlist.length)}
  <button className="bnav-item" onClick={()=>setCartOpen(true)}
   aria-label={ready?'Open bag, '+count+' items':'Open bag'}>
   <span className="bnav-ico">{BAG}
    {ready&&count>0&&<span className="bagbadge">{count}</span>}</span>
   <span>Bag</span></button>
 </nav>;}
