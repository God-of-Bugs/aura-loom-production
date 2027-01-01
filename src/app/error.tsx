'use client';
export default function Error({reset}:{error:Error;reset:()=>void}){return <div className="wrap empty">
<h1>Something snagged</h1><p className="muted">An unexpected error occurred. Your bag is saved on this device.</p>
<button className="btn" onClick={reset}>Try Again</button></div>;}
