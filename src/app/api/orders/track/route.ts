import {NextRequest,NextResponse} from 'next/server'; import {readStore} from '@/lib/localStore'; import {rateLimited} from '@/lib/rateLimit';
export async function POST(req:NextRequest){if(rateLimited('track:'+(req.headers.get('x-forwarded-for')||'local')))return NextResponse.json({ok:false},{status:429});
 const{email,orderId}=await req.json();const o=readStore().orders.find(x=>x.id===orderId&&x.customer.email===String(email||'').toLowerCase());
 if(!o)return NextResponse.json({ok:false},{status:404});
 // Redacted: no address, phone or payment data leaves this endpoint.
 return NextResponse.json({ok:true,order:{id:o.id,status:o.status,items:o.items,totalInr:o.totalInr,shipping:o.shipping,discount:o.discount,createdAt:o.createdAt,city:o.customer.city,country:o.customer.country}});}
