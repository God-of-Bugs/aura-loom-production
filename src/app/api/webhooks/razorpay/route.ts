import { NextRequest, NextResponse } from 'next/server';
import { verifyHmac, applyPaymentResult } from '@/lib/webhooks';
// Razorpay webhook: x-razorpay-signature = HMAC-SHA256(raw body, RAZORPAY_WEBHOOK_SECRET), hex.
export async function POST(req: NextRequest) {
  const raw = await req.text();
  if (!verifyHmac(raw, req.headers.get('x-razorpay-signature'), process.env.RAZORPAY_WEBHOOK_SECRET))
    return NextResponse.json({ ok: false, error: 'Invalid signature' }, { status: 401 });
  const event = JSON.parse(raw);
  const entity = event?.payload?.payment?.entity || {};
  const orderId = entity.notes?.order_id || entity.order_id;
  if (!orderId) return NextResponse.json({ ok: true, ignored: true });
  const paid = event.event === 'payment.captured' || event.event === 'order.paid';
  const failed = event.event === 'payment.failed';
  if (!paid && !failed) return NextResponse.json({ ok: true, ignored: true });
  const r = applyPaymentResult(String(orderId), paid, 'razorpay');
  return NextResponse.json({ ok: true, ...r });
}
