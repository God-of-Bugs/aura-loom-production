import {Suspense} from 'react';
import PlpClient from '@/components/PlpClient';
import {PlpSkeleton} from '@/components/Skeletons';
export const dynamic='force-dynamic'; // query + filters live in URL params
export default function Search(){
 return <Suspense fallback={<PlpSkeleton/>}><PlpClient preset={{kind:'search'}}/></Suspense>;
}
