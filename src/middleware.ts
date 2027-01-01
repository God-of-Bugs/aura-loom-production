import { NextRequest, NextResponse } from 'next/server';
// Geo auto-detection: Cloudflare sets CF-IPCountry in production.
// IN -> INR, AE -> AED, anything else -> AED fallback (spec). Manual switcher cookie wins.
export function middleware(req: NextRequest) {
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
