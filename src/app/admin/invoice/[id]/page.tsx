import { requireAdmin } from '@/lib/auth';
import { readStore } from '@/lib/localStore';
// Print/PDF invoice (browser print -> Save as PDF). Admin-only.
export default async function Invoice({ params }: { params: Promise<{ id: string }> }) {
  const me = await requireAdmin();
  if (!me) return <div className="wrap"><h1>Admin login required</h1><p><a href="/admin">Go to Admin CMS</a></p></div>;
  const { id } = await params;
  const o = readStore().orders.find((x: any) => x.id === id);
  if (!o) return <div className="wrap"><h1>Order not found</h1></div>;
  const inr = (n: number) => '₹' + Number(n || 0).toLocaleString('en-IN');
  return <div className="print-doc">
    <p className="no-print"><button className="btn" onClick={undefined}>Use browser Print → Save as PDF</button></p>
    <h1>AURA &amp; LOOM — Tax Invoice</h1>
    <p>Invoice for order <strong>{o.id}</strong> · {new Date(o.createdAt).toLocaleString('en-IN')} · {o.currency || 'INR'} · {o.paymentGateway || o.payment}{o.demoMode ? ' (demo mode)' : ''}</p>
    <p><strong>Billed to:</strong> {o.customer.name}, {o.customer.city}, {o.customer.country} · {o.customer.email}</p>
    <table style={{ width: '100%' }}><thead><tr><th>Item</th><th>Size</th><th>Qty</th><th>Amount (incl. taxes)</th></tr></thead>
      <tbody>{o.items.map((i: any) => <tr key={i.productId + i.size}><td>{i.name}</td><td>{i.size}</td><td>{i.qty}</td><td>{inr(i.priceInr * i.qty)}</td></tr>)}</tbody></table>
    <p>Discount: −{inr(o.discount)} · Shipping: {inr(o.shipping)}</p>
    <h2>Total: {inr(o.totalInr)}</h2>
    <p className="muted">Prices include taxes where applicable. GSTIN and legal entity details are added when the business registration is finalised.</p>
  </div>;
}
