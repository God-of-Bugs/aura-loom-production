import { NextRequest, NextResponse } from 'next/server';

// Verify the admin session cookie at the edge so /admin (and invoice/label
// print pages) never render for signed-out visitors. The admin API routes
// re-check with requireAdmin() as well — this gate is the first lock, not
// the only one. Fails closed if SESSION_SECRET is missing in production.
async function hasValidAdminSession(req: NextRequest): Promise<boolean> {
  const token = req.cookies.get('al_admin')?.value;
  if (!token) return false;
  const secret = process.env.SESSION_SECRET
    || (process.env.NODE_ENV === 'production' ? null : 'dev-only-change-me');
  if (!secret) return false;
  const [body, sig] = token.split('.');
  if (!body || !sig) return false;
  try {
    const key = await crypto.subtle.importKey(
      'raw', new TextEncoder().encode(secret),
      { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const mac = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(body));
    const expected = btoa(String.fromCharCode(...new Uint8Array(mac)))
      .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    if (sig.length !== expected.length) return false;
    let diff = 0;
    for (let i = 0; i < sig.length; i++) diff |= sig.charCodeAt(i) ^ expected.charCodeAt(i);
    if (diff !== 0) return false;
    const json = atob(body.replace(/-/g, '+').replace(/_/g, '/'));
    const data = JSON.parse(json);
    return typeof data.exp === 'number' && data.exp > Date.now();
  } catch { return false; }
}

// Geo auto-detection: Cloudflare sets CF-IPCountry in production.
// IN -> INR, AE -> AED, anything else -> AED fallback (spec). Manual switcher cookie wins.
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if ((pathname === '/admin' || pathname.startsWith('/admin/'))
      && pathname !== '/admin/login') {
    if (!(await hasValidAdminSession(req))) {
      const url = req.nextUrl.clone();
      url.pathname = '/admin/login';
      url.search = '';
      return NextResponse.redirect(url);
    }
  }
  const res = NextResponse.next();
  if (!req.cookies.get('al_cur')) {
    const country = (req.headers.get('cf-ipcountry') || req.headers.get('x-vercel-ip-country') || '').toUpperCase();
    if (country) {
      const cur = country === 'IN' ? 'INR' : 'AED';
      res.cookies.set('al_cur', cur, { path: '/', maxAge: 60 * 60 * 24 * 180, sameSite: 'lax' });
      res.cookies.set('al_country', country, { path: '/', maxAge: 60 * 60 * 24 * 180, sameSite: 'lax' });
    }
  }
  return res;
}
export const config = { matcher: ['/((?!_next/static|_next/image|favicon.ico|images/).*)'] };
