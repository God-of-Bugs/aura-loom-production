import {NextRequest,NextResponse} from 'next/server'; import {readStore,writeStore} from '@/lib/localStore'; import {rateLimited} from '@/lib/rateLimit';
const EMAIL=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export async function POST(req:NextRequest){
 if(rateLimited('news:'+(req.headers.get('x-forwarded-for')||'local'),10))return NextResponse.json({ok:false,error:'Too many requests'},{status:429});
 const{email}=await req.json().catch(()=>({}));
 if(!EMAIL.test(String(email||'')))return NextResponse.json({ok:false,error:'Enter a valid email address.'},{status:400});
 const s=readStore(); const e=String(email).toLowerCase();
 if(!s.newsletter.some(x=>x.email===e))s.newsletter.push({id:'n'+Date.now(),email:e,createdAt:new Date().toISOString()});
 writeStore(s); return NextResponse.json({ok:true});}
