'use client';
import React,{createContext,useContext,useEffect,useState} from 'react';
import {Currency,Product,PRODUCTS} from '@/lib/products'; import {track} from '@/lib/analytics';
export type CartItem={productId:string;size:string;qty:number};
export type PromoState={code:string;percent:number}|null;
type Ctx={cart:CartItem[];ready:boolean;add:(p:Product,size:string)=>void;
 remove:(id:string,size:string)=>void;setQty:(id:string,size:string,q:number)=>void;
 clear:()=>void;currency:Currency;setCurrency:(c:Currency)=>void;
 wishlist:string[];toggleWish:(id:string,silent?:boolean)=>void;
 cartOpen:boolean;setCartOpen:(b:boolean)=>void;
 promo:PromoState;applyPromo:(code:string)=>Promise<boolean>;clearPromo:()=>void};
const C=createContext<Ctx>(null as any); export const useStore=()=>useContext(C);

// Stock is per product across all sizes: total qty in bag may never exceed it.
const stockOf=(id:string)=>PRODUCTS.find(p=>p.id===id)?.stock??0;
function capCart(items:CartItem[]):CartItem[]{
 const used:Record<string,number>={};const out:CartItem[]=[];
 for(const it of items){const room=Math.max(0,stockOf(it.productId)-(used[it.productId]||0));
  const qty=Math.min(it.qty,room);if(qty<1)continue;
  used[it.productId]=(used[it.productId]||0)+qty;out.push({...it,qty});}
 return out;}

export default function StoreProvider({children}:{children:React.ReactNode}){
 const[cart,setCart]=useState<CartItem[]>([]);const[currency,setCurrency]=useState<Currency>('INR');
 const[wishlist,setWishlist]=useState<string[]>([]);const[cartOpen,setCartOpen]=useState(false);
 const[promo,setPromo]=useState<PromoState>(null);const[ready,setReady]=useState(false);
 const[toast,setToast]=useState('');
 useEffect(()=>{try{
  setCart(capCart(JSON.parse(localStorage.getItem('al_cart')||'[]')));
  setWishlist(JSON.parse(localStorage.getItem('al_wish')||'[]'));
  const savedPromo=JSON.parse(localStorage.getItem('al_promo_state')||'null');
  if(savedPromo?.code&&savedPromo?.percent>0)setPromo(savedPromo);
  const cookie=document.cookie.match(/(?:^|; )al_cur=(INR|AED)/)?.[1];
  const cur=cookie||localStorage.getItem('al_cur');
  if(cur==='INR'||cur==='AED')setCurrency(cur as Currency);
 }catch{}finally{setReady(true);}},[]);
 useEffect(()=>{if(ready)localStorage.setItem('al_cart',JSON.stringify(cart));},[cart,ready]);
 useEffect(()=>{if(ready)localStorage.setItem('al_wish',JSON.stringify(wishlist));},[wishlist,ready]);
 useEffect(()=>{if(!ready)return;
  if(promo){localStorage.setItem('al_promo_state',JSON.stringify(promo));
   localStorage.setItem('al_promo',promo.code);
   localStorage.setItem('al_discount',String(promo.percent));}
  else{localStorage.removeItem('al_promo_state');localStorage.removeItem('al_promo');
   localStorage.removeItem('al_discount');}},[promo,ready]);
 const add=(p:Product,size:string)=>{
  track('AddToCart',{content_ids:[p.id],content_name:p.name,value:p.priceInr,currency:'INR'});
  setCart(prev=>{const i=prev.findIndex(x=>x.productId===p.id&&x.size===size);
   const next=i>=0?prev.map((x,j)=>j===i?{...x,qty:x.qty+1}:x)
    :[...prev,{productId:p.id,size,qty:1}];
   return capCart(next);});
  setCartOpen(true);};
 const remove=(id:string,size:string)=>setCart(p=>p.filter(x=>!(x.productId===id&&x.size===size)));
 const setQty=(id:string,size:string,q:number)=>setCart(p=>capCart(
  q<1?p.filter(x=>!(x.productId===id&&x.size===size))
     :p.map(x=>x.productId===id&&x.size===size?{...x,qty:q}:x)));
 const toggleWish=(id:string,silent=false)=>{
  const has=wishlist.includes(id);
  setWishlist(p=>p.includes(id)?p.filter(x=>x!==id):[...p,id]);
  if(!silent){const name=PRODUCTS.find(x=>x.id===id)?.name||'Piece';
   setToast(has?name+' removed from wishlist':name+' saved to wishlist');}};
 useEffect(()=>{if(!toast)return;
  const t=setTimeout(()=>setToast(''),2600);return()=>clearTimeout(t);},[toast]);
 const applyPromo=async(code:string)=>{
  const clean=code.trim().toUpperCase();if(!clean)return false;
  try{const ctrl=new AbortController();const t=setTimeout(()=>ctrl.abort(),10000);
   const r=await fetch('/api/promos/validate',{method:'POST',
    headers:{'Content-Type':'application/json'},body:JSON.stringify({code:clean}),
    signal:ctrl.signal});clearTimeout(t);
   const d=await r.json().catch(()=>({}));
   if(d.ok&&d.percent>0){setPromo({code:clean,percent:d.percent});return true;}
   setPromo(null);return false;
  }catch{return false;}};
 return <C.Provider value={{cart,ready,add,remove,setQty,
  clear:()=>{setCart([]);setPromo(null);},currency,
  setCurrency:(c)=>{setCurrency(c);localStorage.setItem('al_cur',c);
   document.cookie='al_cur='+c+'; path=/; max-age='+(60*60*24*180)+'; samesite=lax';},
  wishlist,toggleWish,cartOpen,setCartOpen,promo,applyPromo,
  clearPromo:()=>setPromo(null)}}>{children}
 {toast&&<div className="toast" role="status">{toast}</div>}</C.Provider>;}
