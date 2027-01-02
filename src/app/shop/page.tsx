import {Suspense} from 'react';
import PlpClient from '@/components/PlpClient';
export const dynamic='force-dynamic'; // filter state lives in URL params
export default function Shop(){
 return <Suspense><PlpClient preset={{kind:'shop'}}/></Suspense>;
}
