import {NextRequest,NextResponse} from 'next/server'; import {readStore,writeStore} from '@/lib/localStore'; import {rateLimited} from '@/lib/rateLimit';
const EMAIL=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export async function POST(req:NextRequest){
 if(rateLimited('contact:'+(req.headers.get('x-forwarded-for')||'local'),10))return NextResponse.json({ok:false,error:'Too many requests'},{status:429});
 const{name,email,message}=await req.json().catch(()=>({}));
 if(!String(name||'').trim()||!EMAIL.test(String(email||''))||String(message||'').trim().length<5)
  return NextResponse.json({ok:false,error:'Please add your name, a valid email and a short message.'},{status:400});
 const s=readStore();
 s.messages.push({id:'m'+Date.now(),name:String(name).slice(0,80),email:String(email).toLowerCase(),message:String(message).slice(0,2000),createdAt:new Date().toISOString(),read:false});
 writeStore(s); return NextResponse.json({ok:true});}
