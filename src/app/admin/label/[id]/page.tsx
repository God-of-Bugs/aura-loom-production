import { requireAdmin } from '@/lib/auth';
import { readStore } from '@/lib/localStore';
// Shipping label stub (print view). Live Shiprocket/DHL label API hooks in with merchant keys.
export default async function Label({ params }: { params: Promise<{ id: string }> }) {
  const me = await requireAdmin();
  if (!me) return <div className="wrap"><h1>Admin login required</h1><p><a href="/admin">Go to Admin CMS</a></p></div>;
  const { id } = await params;
  const o = readStore().orders.find((x: any) => x.id === id);
  if (!o) return <div className="wrap"><h1>Order not found</h1></div>;
  const carrier = o.currency === 'AED' ? 'DHL / Aramex (UAE)' : 'Shiprocket / BlueDart (India)';
  return <div className="print-doc" style={{ border: '2px solid var(--charcoal)', maxWidth: 520 }}>
    <p className="no-print muted">Label stub — live carrier label generates via {carrier} API once merchant keys are added. Print this page for the parcel meanwhile.</p>
    <h1 style={{ letterSpacing: '.14em' }}>AURA &amp; LOOM</h1>
    <p><strong>Order:</strong> {o.id} · <strong>Carrier:</strong> {carrier}</p>
    <p><strong>Ship to:</strong><br />{o.customer.name}<br />{o.customer.city}, {o.customer.country}<br />{o.customer.phone}</p>
    <p><strong>Items:</strong> {o.items.map((i: any) => `${i.name} (${i.size}) × ${i.qty}`).join(', ')}</p>
    <p><strong>{o.payment === 'cod' ? 'COD — collect ₹' + Number(o.totalInr).toLocaleString('en-IN') : 'Prepaid / gateway'}</strong></p>
  </div>;
}
