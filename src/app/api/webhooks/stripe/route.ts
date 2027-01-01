import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { applyPaymentResult } from '@/lib/webhooks';
// Stripe webhook: stripe-signature "t=...,v1=..." = HMAC-SHA256(`${t}.${raw}`, STRIPE_WEBHOOK_SECRET), hex.
export async function POST(req: NextRequest) {
  const raw = await req.text();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const header = req.headers.get('stripe-signature') || '';
  const parts = Object.fromEntries(header.split(',').map(kv => kv.split('=')));
  if (!secret || !parts.t || !parts.v1) return NextResponse.json({ ok: false, error: 'Invalid signature' }, { status: 401 });
  const expected = crypto.createHmac('sha256', secret).update(`${parts.t}.${raw}`).digest('hex');
  const a = Buffer.from(expected), b = Buffer.from(parts.v1);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b))
    return NextResponse.json({ ok: false, error: 'Invalid signature' }, { status: 401 });
  const event = JSON.parse(raw);
  const obj = event?.data?.object || {};
  const orderId = obj.metadata?.order_id || obj.client_reference_id;
  if (!orderId) return NextResponse.json({ ok: true, ignored: true });
  const paid = event.type === 'checkout.session.completed' || event.type === 'payment_intent.succeeded';
  const failed = event.type === 'payment_intent.payment_failed' || event.type === 'checkout.session.expired';
  if (!paid && !failed) return NextResponse.json({ ok: true, ignored: true });
  const r = applyPaymentResult(String(orderId), paid, 'stripe');
  return NextResponse.json({ ok: true, ...r });
}
