'use client';
import React,{createContext,useContext,useEffect,useState} from 'react';
import {Currency,Product} from '@/lib/products'; import {track} from '@/lib/analytics';
export type CartItem={productId:string;size:string;qty:number};
type Ctx={cart:CartItem[];add:(p:Product,size:string)=>void;remove:(id:string,size:string)=>void;setQty:(id:string,size:string,q:number)=>void;clear:()=>void;currency:Currency;setCurrency:(c:Currency)=>void;wishlist:string[];toggleWish:(id:string)=>void;cartOpen:boolean;setCartOpen:(b:boolean)=>void};
const C=createContext<Ctx>(null as any); export const useStore=()=>useContext(C);
export default function StoreProvider({children}:{children:React.ReactNode}){
 const[cart,setCart]=useState<CartItem[]>([]);const[currency,setCurrency]=useState<Currency>('INR');
 const[wishlist,setWishlist]=useState<string[]>([]);const[cartOpen,setCartOpen]=useState(false);
 useEffect(()=>{try{setCart(JSON.parse(localStorage.getItem('al_cart')||'[]'));setWishlist(JSON.parse(localStorage.getItem('al_wish')||'[]'));const cookie=document.cookie.match(/(?:^|; )al_cur=(INR|AED)/)?.[1];const cur=cookie||localStorage.getItem('al_cur');if(cur==='INR'||cur==='AED')setCurrency(cur as Currency);}catch{}},[]);
 useEffect(()=>{localStorage.setItem('al_cart',JSON.stringify(cart));},[cart]);
 useEffect(()=>{localStorage.setItem('al_wish',JSON.stringify(wishlist));},[wishlist]);
 const add=(p:Product,size:string)=>{track('AddToCart',{content_ids:[p.id],content_name:p.name,value:p.priceInr,currency:'INR'});setCart(prev=>{const i=prev.findIndex(x=>x.productId===p.id&&x.size===size);if(i>=0){const n=[...prev];n[i]={...n[i],qty:n[i].qty+1};return n;}return[...prev,{productId:p.id,size,qty:1}];});setCartOpen(true);};
 const remove=(id:string,size:string)=>setCart(p=>p.filter(x=>!(x.productId===id&&x.size===size)));
 const setQty=(id:string,size:string,q:number)=>setCart(p=>q<1?p.filter(x=>!(x.productId===id&&x.size===size)):p.map(x=>x.productId===id&&x.size===size?{...x,qty:q}:x));
 const toggleWish=(id:string)=>setWishlist(p=>p.includes(id)?p.filter(x=>x!==id):[...p,id]);
 return <C.Provider value={{cart,add,remove,setQty,clear:()=>setCart([]),currency,setCurrency:(c)=>{setCurrency(c);localStorage.setItem('al_cur',c);document.cookie='al_cur='+c+'; path=/; max-age='+(60*60*24*180)+'; samesite=lax';},wishlist,toggleWish,cartOpen,setCartOpen}}>{children}</C.Provider>;}
