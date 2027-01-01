import crypto from 'crypto'; import {cookies} from 'next/headers';
export function hashPassword(pw:string){const salt=crypto.randomBytes(16).toString('hex');const h=crypto.scryptSync(pw,salt,64).toString('hex');return salt+':'+h;}
export function verifyPassword(pw:string,stored:string){const[salt,h]=stored.split(':');if(!salt||!h)return false;const c=crypto.scryptSync(pw,salt,64);return crypto.timingSafeEqual(c,Buffer.from(h,'hex'));}
const secret=()=>process.env.SESSION_SECRET||'dev-only-change-me';
// Spec roles: SUPER_ADMIN (full), MARKETING_EDITOR (content/catalogue/promos, no order/inbox writes), viewer (read-only). Legacy 'admin' sessions map to SUPER_ADMIN.
export type Role='SUPER_ADMIN'|'MARKETING_EDITOR'|'viewer';
export function signSession(email:string,role:Role='SUPER_ADMIN'){const body=Buffer.from(JSON.stringify({email,role,exp:Date.now()+1000*60*60*8})).toString('base64url');const sig=crypto.createHmac('sha256',secret()).update(body).digest('base64url');return body+'.'+sig;}
export async function requireAdmin(){const c=await cookies();const t=c.get('al_admin')?.value;if(!t)return null;const[body,sig]=t.split('.');const exp=crypto.createHmac('sha256',secret()).update(body).digest('base64url');
 if(!sig||sig.length!==exp.length||!crypto.timingSafeEqual(Buffer.from(sig),Buffer.from(exp)))return null;
 try{const d=JSON.parse(Buffer.from(body,'base64url').toString());return d.exp>Date.now()?{email:d.email,role:(d.role==='viewer'||d.role==='MARKETING_EDITOR'?d.role:'SUPER_ADMIN') as Role}:null;}catch{return null;}}
