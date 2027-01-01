import Link from 'next/link';
export default function NotFound(){return <div className="wrap empty"><p className="muted">404</p>
<h1>This thread came loose</h1><p className="muted">The page you are looking for is not in the collection.</p>
<p><Link className="btn" href="/">Back Home</Link> <Link className="btn ghost" href="/shop">Shop All</Link></p></div>;}
