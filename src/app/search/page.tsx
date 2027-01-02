import {Suspense} from 'react';
import PlpClient from '@/components/PlpClient';
export const dynamic='force-dynamic'; // query + filters live in URL params
export default function Search(){
 return <Suspense><PlpClient preset={{kind:'search'}}/></Suspense>;
}
