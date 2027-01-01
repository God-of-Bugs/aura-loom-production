import {NextRequest,NextResponse} from 'next/server'; import {readStore,promoUsable} from '@/lib/localStore'; import {rateLimited} from '@/lib/rateLimit';
export async function POST(req:NextRequest){if(rateLimited('promo:'+(req.headers.get('x-forwarded-for')||'local')))return NextResponse.json({ok:false},{status:429});
 const{code}=await req.json();const p=readStore().promos.find(x=>promoUsable(x)&&x.code===String(code||'').toUpperCase());
 return NextResponse.json(p?{ok:true,percent:p.percent}:{ok:false});}
