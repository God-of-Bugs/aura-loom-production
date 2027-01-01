export default function Stores(){const stores=[
 ['Mumbai','Bandra West, Mumbai','+91 90000 00001','10 AM – 9 PM'],
 ['Delhi','Connaught Place, New Delhi','+91 90000 00002','10 AM – 9 PM'],
 ['Bengaluru','Indiranagar, Bengaluru','+91 90000 00003','10 AM – 9 PM'],
 ['Dubai','Jumeirah, Dubai, UAE','+971 50 000 0004','10 AM – 10 PM']];
 return <div className="wrap"><h1>Store Locator</h1>
 <iframe title="AURA and LOOM stores map" src="https://www.google.com/maps?q=Mumbai%2C%20Delhi%2C%20Bengaluru%2C%20Dubai&output=embed" width="100%" height="340" loading="lazy" style={{border:'1px solid var(--line)',marginBottom:24}}/><div className="grid2">{stores.map(s=><div key={s[0]} className="admincard">
 <h3>{s[0]}</h3><p>{s[1]}</p><p className="muted">{s[2]} · {s[3]}</p>
 <a className="btn ghost" target="_blank" rel="noreferrer" href={'https://www.google.com/maps/search/'+encodeURIComponent('AURA LOOM '+s[1])}>Get Directions</a></div>)}</div>
 <p className="muted">Addresses and phone numbers are placeholders until final store details are set.</p></div>;}
