import fs from 'fs'; import path from 'path';
import {PRODUCTS,Product} from './products';
// Preview persistence only. Production uses PostgreSQL via DATABASE_URL (see db/migrations).
// Vercel's filesystem is read-only except /tmp: try the project dir first
// (local dev), fall back to /tmp (ephemeral) so writes never throw and hang
// a form. Real persistence arrives with PostgreSQL.
const DIRS=[path.join(process.cwd(),'.local-data'),path.join('/tmp','aura-loom-data')];
export type Banner={id:string;title:string;text:string;active:boolean;startsAt?:string;endsAt?:string};
export type Promo={code:string;percent:number;active:boolean;startsAt?:string;expiresAt?:string;usageCount?:number;maxUses?:number;type?:'percent'|'flat';flatInr?:number;minOrderInr?:number;minOrderAed?:number};
export type Cms={announcement:string;heroHeadline:string;heroSub:string;heroCtaLabel:string;heroCtaHref:string;flashSaleText:string};
export type ReturnReq={id:string;orderId:string;email:string;type:'return'|'exchange';reason:string;size?:string;status:'pending'|'approved'|'rejected';createdAt:string};
export type InboxItem={id:string;email:string;name?:string;message?:string;createdAt:string;read?:boolean};
export type Store={products:Product[];banners:Banner[];promos:Promo[];orders:any[];newsletter:InboxItem[];messages:InboxItem[];cms:Cms;returns:ReturnReq[]};
const seed=():Store=>({products:PRODUCTS,
 banners:[{id:'b1',title:'The Linen Edit',text:'Free express shipping on orders above ₹2,999',active:true}],
 promos:[{code:'AURA10',percent:10,active:true,usageCount:0}],
 orders:[],newsletter:[],messages:[],returns:[],cms:{announcement:'Free Express Shipping on orders above ₹2,999',heroHeadline:'Clothing that breathes with you',heroSub:'Linen, organic cotton and wool — cut easy, made honestly, worn for years.',heroCtaLabel:'Shop Women',heroCtaHref:'/category/women',flashSaleText:''}});
export function readStore():Store{
 for(const dir of DIRS){try{
  const s={...seed(),...JSON.parse(fs.readFileSync(path.join(dir,'store.json'),'utf8'))};
  // Catalogue trimmed to the 24 unique-photo products (2027-01-02): drop the
  // old colour-variant ids from any persisted store; admin-added ids stay.
  const REMOVED=new Set(['w7','w8','w9','w10','w11','w12','w13','w14','w15','w16','w17','w18','m7','m8','m9','m10','m11','m12','m13','m14','m15','m16','e7','e8','e9','e10','e11','e12','e13','e14','e15','a7','a8','a9','a10','a11','a12','a13','a14','a15']);
  s.products=s.products.filter((p:Product)=>!REMOVED.has(p.id));
  const have=new Set(s.products.map((p:Product)=>p.id));
  for(const p of PRODUCTS)if(!have.has(p.id))s.products.push(p);
  return s;}catch{}}
 return seed();}
export function writeStore(s:Store):boolean{
 for(const dir of DIRS){try{fs.mkdirSync(dir,{recursive:true});
  fs.writeFileSync(path.join(dir,'store.json'),JSON.stringify(s,null,2));return true;}catch{}}
 return false;}
export function activeBanners(s:Store){const now=Date.now();
 return s.banners.filter(b=>b.active&&(!b.startsAt||Date.parse(b.startsAt)<=now)&&(!b.endsAt||Date.parse(b.endsAt)>=now));}
export function promoUsable(p:Promo){const now=Date.now();return p.active&&(!p.startsAt||Date.parse(p.startsAt)<=now)&&(!p.expiresAt||Date.parse(p.expiresAt)>=now)&&(!p.maxUses||(p.usageCount||0)<p.maxUses);}
export function promoDiscount(p:Promo|undefined,subtotal:number){if(!p)return 0;if(p.minOrderInr&&subtotal<p.minOrderInr)return 0;return p.type==='flat'?Math.min(p.flatInr||0,subtotal):Math.round(subtotal*p.percent/100);}
