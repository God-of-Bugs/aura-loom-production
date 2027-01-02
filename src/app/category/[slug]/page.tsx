import {Suspense} from 'react'; import {notFound} from 'next/navigation';
import PlpClient from '@/components/PlpClient';
import {PlpSkeleton} from '@/components/Skeletons'; import {CATEGORIES} from '@/lib/products';
export const dynamic='force-dynamic'; // filter state lives in URL params
export default async function Category({params}:{params:Promise<{slug:string}>}){
 const{slug}=await params;
 if(!CATEGORIES.some(c=>c.slug===slug))notFound();
 return <Suspense fallback={<PlpSkeleton/>}><PlpClient preset={{kind:'category',slug}}/></Suspense>;
}
