import {NextRequest,NextResponse} from 'next/server'; import {verifyPassword,signSession} from '@/lib/auth'; import {rateLimited} from '@/lib/rateLimit';
export async function POST(req:NextRequest){
 if(rateLimited('login:'+(req.headers.get('x-forwarded-for')||'local'),5,300000))return NextResponse.json({ok:false,error:'Too many attempts. Try later.'},{status:429});
 const{email,password}=await req.json();
 const okEmail=process.env.ADMIN_EMAIL||'admin@auraloom.example'; const hash=process.env.ADMIN_PASSWORD_HASH||'';
 if(!hash)return NextResponse.json({ok:false,error:'Admin password not configured. Set ADMIN_PASSWORD_HASH in .env.local (see README).'},{status:503});
 const viewerEmail=process.env.VIEWER_EMAIL||''; const viewerHash=process.env.VIEWER_PASSWORD_HASH||'';
 let role:'SUPER_ADMIN'|'MARKETING_EDITOR'|'viewer'|null=null;
 const editorEmail=process.env.EDITOR_EMAIL||''; const editorHash=process.env.EDITOR_PASSWORD_HASH||'';
 if(email===okEmail&&verifyPassword(String(password||''),hash))role='SUPER_ADMIN';
 else if(editorEmail&&editorHash&&email===editorEmail&&verifyPassword(String(password||''),editorHash))role='MARKETING_EDITOR';
 else if(viewerEmail&&viewerHash&&email===viewerEmail&&verifyPassword(String(password||''),viewerHash))role='viewer';
 if(!role)return NextResponse.json({ok:false,error:'Invalid credentials'},{status:401});
 const res=NextResponse.json({ok:true,role});res.cookies.set('al_admin',signSession(email,role),{httpOnly:true,sameSite:'lax',path:'/',maxAge:60*60*8,secure:process.env.NODE_ENV==='production'});
 return res;}
