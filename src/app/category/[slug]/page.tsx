import CategoryClient from '@/components/CategoryClient'; import {CATEGORIES} from '@/lib/products';
export const revalidate=60; // ISR
export function generateStaticParams(){return CATEGORIES.map(c=>({slug:c.slug}));}
export default async function Category({params}:{params:Promise<{slug:string}>}){const{slug}=await params;return <CategoryClient slug={slug}/>;} 
