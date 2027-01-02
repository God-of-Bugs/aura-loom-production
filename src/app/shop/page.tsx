import {Suspense} from 'react';
import PlpClient from '@/components/PlpClient';
import {PlpSkeleton} from '@/components/Skeletons';
export const dynamic='force-dynamic'; // filter state lives in URL params
export default function Shop(){
 return <Suspense fallback={<PlpSkeleton/>}><PlpClient preset={{kind:'shop'}}/></Suspense>;
}
