import { NextRequest, NextResponse } from 'next/server';
import { readStore, writeStore } from '@/lib/localStore';
import { rateLimited } from '@/lib/rateLimit';
// One-click return/exchange request. Verified against order id + email; nothing else exposed.
export async function POST(req: NextRequest) {
  if (rateLimited('return:' + (req.headers.get('x-forwarded-for') || 'local'), 10))
    return NextResponse.json({ ok: false, error: 'Too many requests' }, { status: 429 });
  const b = await req.json().catch(() => null);
  if (!b) return NextResponse.json({ ok: false, error: 'Invalid request' }, { status: 400 });
  const email = String(b.email || '').toLowerCase().trim();
  const store = readStore();
  const order = store.orders.find((o: any) => o.id === b.orderId && o.customer.email === email);
  if (!order) return NextResponse.json({ ok: false, error: 'No order found for that email and order number.' }, { status: 404 });
  if (!['return', 'exchange'].includes(b.type) || !String(b.reason || '').trim())
    return NextResponse.json({ ok: false, error: 'Choose return or exchange and give a reason.' }, { status: 400 });
  const reqItem = { id: 'RT-' + (1001 + store.returns.length), orderId: order.id, email, type: b.type, reason: String(b.reason).slice(0, 500), size: b.size || undefined, status: 'pending' as const, createdAt: new Date().toISOString() };
  store.returns.push(reqItem);
  order.status = 'Return Requested';
  writeStore(store);
  return NextResponse.json({ ok: true, returnId: reqItem.id });
}
