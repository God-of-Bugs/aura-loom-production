import Link from 'next/link'; import Newsletter from './Newsletter';
// Footer cleanup (Phase 1): readable type, collapsible columns on mobile
// (details/summary; forced open look on desktop via CSS), honest trust row.
// Admin link kept — removing it is Mayank's pending decision.
const COLS:{title:string;links:[string,string][]}[]=[
 {title:'Shop',links:[['Women','/shop?category=women'],['Men','/shop?category=men'],
  ['Essentials','/shop?category=essentials'],['Accessories','/shop?category=accessories'],
  ['Shop All','/shop']]},
 {title:'Company',links:[['About','/pages/about'],
  ['Sustainability Report','/pages/sustainability'],['Careers','/pages/careers'],
  ['Our Craft','/pages/our-craft'],['Contact','/pages/contact']]},
 {title:'Help',links:[['Store Locator','/stores'],['Track Order','/account'],
  ['FAQ','/pages/faq'],['Delivery & Returns','/pages/delivery-returns'],
  ['Wishlist','/wishlist'],['Privacy','/pages/privacy'],['Terms','/pages/terms'],
  ['Admin','/admin']]}];
export default function Footer(){return <footer className="footer">
 <div className="foot-brand"><strong>AURA &amp; LOOM</strong>
  <p>Contemporary sustainable fashion in linen, organic cotton and wool.
  Stores in Mumbai, Delhi, Bengaluru and Dubai.</p>
  <ul className="foot-trust">
   <li>Free express shipping above ₹2,999</li>
   <li>15-day easy returns &amp; size exchange</li>
   <li>Demo payments — no real money is taken</li>
  </ul></div>
 {COLS.map(c=><details key={c.title} className="foot-col" open>
  <summary>{c.title}</summary>
  <div>{c.links.map(([label,href])=><Link key={href+label}
   prefetch={false} href={href}>{label}</Link>)}</div>
 </details>)}
 <div className="footnews"><h4>Stay in the loop</h4><Newsletter/>
  <p className="fine">One thoughtful email a month. No spam, unsubscribe anytime.</p></div>
 <p className="fine">Personal showcase project by Mayank Kumar. Payments run in demo mode.</p>
</footer>;}
