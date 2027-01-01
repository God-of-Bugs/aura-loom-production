import crypto from 'crypto';
import { readStore, writeStore } from './localStore';
// Shared gateway webhook handling. Demo-safe: without the env secret, or with a bad
// signature, the request is rejected. Card data never reaches this server.
export function verifyHmac(raw: string, signature: string | null, secret: string | undefined, encoding: 'hex' | 'base64' = 'hex') {
  if (!secret || !signature) return false;
  const expected = crypto.createHmac('sha256', secret).update(raw).digest(encoding);
  const a = Buffer.from(expected), b = Buffer.from(signature);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
// Mark an order paid (idempotent) or restock it on payment failure.
export function applyPaymentResult(orderId: string, paid: boolean, gateway: string) {
  const store = readStore();
  const order = store.orders.find((o: any) => o.id === orderId);
  if (!order) return { found: false };
  if (order.paymentStatus === 'paid') return { found: true, already: true };
  if (paid) {
    order.paymentStatus = 'paid'; order.paymentGateway = gateway; order.paidAt = new Date().toISOString();
    // Stock was reserved atomically at order creation; confirming payment keeps the deduction.
  } else {
    order.paymentStatus = 'failed';
    if (order.stockReserved) {
      for (const i of order.items) { const p = store.products.find((x: any) => x.id === i.productId); if (p) p.stock += i.qty; }
      order.stockReserved = false;
    }
  }
  writeStore(store);
  return { found: true };
}
