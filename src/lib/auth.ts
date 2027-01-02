import crypto from 'crypto'; import {cookies} from 'next/headers';
export function hashPassword(pw:string){const salt=crypto.randomBytes(16).toString('hex');const h=crypto.scryptSync(pw,salt,64).toString('hex');return salt+':'+h;}
export function verifyPassword(pw:string,stored:string){const[salt,h]=stored.split(':');if(!salt||!h)return false;const c=crypto.scryptSync(pw,salt,64);return crypto.timingSafeEqual(c,Buffer.from(h,'hex'));}
// Fail closed: in production a missing SESSION_SECRET must never fall back to a
// guessable value, or anyone could forge an admin session cookie.
const secret=()=>{const s=process.env.SESSION_SECRET;if(s)return s;
 if(process.env.NODE_ENV==='production')return null;return 'dev-only-change-me';};
// Spec roles: SUPER_ADMIN (full), MARKETING_EDITOR (content/catalogue/promos, no order/inbox writes), viewer (read-only). Legacy 'admin' sessions map to SUPER_ADMIN.
export type Role='SUPER_ADMIN'|'MARKETING_EDITOR'|'viewer';
export function signSession(email:string,role:Role='SUPER_ADMIN'){const key=secret();if(!key)throw new Error('SESSION_SECRET not configured');
 const body=Buffer.from(JSON.stringify({email,role,exp:Date.now()+1000*60*60*8})).toString('base64url');
 const sig=crypto.createHmac('sha256',key).update(body).digest('base64url');return body+'.'+sig;}
export async function requireAdmin(){const key=secret();if(!key)return null;
 const c=await cookies();const t=c.get('al_admin')?.value;if(!t)return null;
 const[body,sig]=t.split('.');if(!body||!sig)return null;
 const exp=crypto.createHmac('sha256',key).update(body).digest('base64url');
 if(sig.length!==exp.length||!crypto.timingSafeEqual(Buffer.from(sig),Buffer.from(exp)))return null;
 try{const d=JSON.parse(Buffer.from(body,'base64url').toString());
  return d.exp>Date.now()?{email:d.email,role:(d.role==='viewer'||d.role==='MARKETING_EDITOR'?d.role:'SUPER_ADMIN') as Role}:null;}catch{return null;}}
