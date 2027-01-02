import type {Metadata} from 'next'; import {notFound} from 'next/navigation'; import {PRODUCTS} from '@/lib/products'; import PdpClient from '@/components/PdpClient';
export const revalidate=60; // ISR
export function generateStaticParams(){return PRODUCTS.map(p=>({slug:p.slug}));}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{
 const{slug}=await params;const p=PRODUCTS.find(x=>x.slug===slug);
 if(!p)return{title:'Product not found'};
 return{title:p.name,description:p.description,alternates:{canonical:'/product/'+p.slug},
  openGraph:{title:p.name+' · AURA & LOOM',description:p.description,images:[p.image]}};}
export default async function PDP({params}:{params:Promise<{slug:string}>}){
 const{slug}=await params;const p=PRODUCTS.find(x=>x.slug===slug);
 if(!p)notFound();
 const base=process.env.NEXT_PUBLIC_SITE_URL||'https://aura-loom.example';
 const jsonLd=p?{'@context':'https://schema.org','@type':'Product',name:p.name,description:p.description,
  image:base+p.image,sku:p.id,brand:{'@type':'Brand',name:'AURA & LOOM'},material:p.fabric,color:p.colour,
  offers:{'@type':'Offer',url:base+'/product/'+p.slug,priceCurrency:'INR',price:p.priceInr,
   availability:p.stock>0?'https://schema.org/InStock':'https://schema.org/OutOfStock'}}:null;
 return <>{jsonLd&&<script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(jsonLd)}}/>}
 <PdpClient slug={slug}/></>;}
