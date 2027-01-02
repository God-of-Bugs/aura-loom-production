'use client';
import {useEffect,useState} from 'react';
const EMPTY={id:'',slug:'',name:'',category:'women',subcategory:'Dresses',priceInr:1999,colour:'Ivory',fabric:'Linen',stock:10,isNew:true,badge:'',image:'/images/products/w1.webp',sizes:['XS','S','M','L','XL','XXL'],description:'',care:'Gentle machine wash cold. Dry in shade.'};
export default function Admin(){const[authed,setAuthed]=useState(false);const[tab,setTab]=useState('dashboard');
 const[data,setData]=useState<any>(null);const[msg,setMsg]=useState('');const[form,setForm]=useState<any>(EMPTY);
 const[openOrder,setOpenOrder]=useState<string|null>(null);const[query,setQuery]=useState('');
 const load=async()=>{const r=await fetch('/api/admin/products');if(r.ok){setData(await r.json());setAuthed(true);}else{window.location.replace('/admin/login');}};
 useEffect(()=>{load();},[]);
 const login=async(e:any)=>{e.preventDefault();const f=new FormData(e.target);
  const r=await fetch('/api/admin/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:f.get('email'),password:f.get('password')})});
  const d=await r.json(); if(d.ok)load(); else setMsg(d.error||'Login failed');};
 const post=async(body:any)=>{const r=await fetch('/api/admin/products',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  const d=await r.json().catch(()=>({})); if(!r.ok)setMsg(d.error||'Save failed'); else if(d.report)setMsg('CSV import: '+d.report.imported+' imported, '+d.report.updated+' updated'+(d.report.errors.length?'. Errors: '+d.report.errors.join(' | '):'')); else setMsg('Saved.'); load();};
 if(!authed)return <div className="wrap"><h1>Admin CMS</h1><p className="muted">Owner access only. Payment and customer data are never shown on the storefront.</p>
  <form className="stack" onSubmit={login}><label>Email<input name="email" type="email" required autoComplete="username" placeholder="Admin email"/></label>
  <label>Password<input name="password" type="password" required autoComplete="current-password" placeholder="Password"/></label><button className="btn">Log in</button></form>
  {msg&&<p className="lowstock" role="alert">{msg}</p>}</div>;
 if(!data)return <div className="wrap">Loading…</div>;
 const ro=data.role==='viewer';const isSuper=data.role==='SUPER_ADMIN';
 const revenue=data.orders.reduce((a:number,o:any)=>a+o.totalInr,0);
 const low=data.products.filter((p:any)=>p.stock<5);
 const byDay:Record<string,{orders:number;revenue:number}>={};
 for(const o of data.orders){const d=(o.createdAt||'').slice(0,10)||'unknown';byDay[d]=byDay[d]||{orders:0,revenue:0};byDay[d].orders++;byDay[d].revenue+=o.totalInr;}
 const days=Object.entries(byDay).sort().reverse().slice(0,14);
 const unread=(data.messages||[]).filter((m:any)=>!m.read).length;
 const tabs=['dashboard','products','import','campaign','banners','orders','returns','promos','inbox'];
 const saveProduct=(e:any)=>{e.preventDefault();
  const slug=form.slug||form.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  const id=form.id||('p'+Date.now().toString(36));
  post({action:'upsertProduct',product:{...form,id,slug,priceInr:+form.priceInr,stock:+form.stock,
   sizes:String(form.sizes).split(',').map((s:string)=>s.trim()).filter(Boolean)}});setForm(EMPTY);};
 return <div className="wrap admin"><nav aria-label="Admin sections">{tabs.map(t=>
  <button key={t} aria-pressed={tab===t} className={'btn '+(tab===t?'':'ghost')} onClick={()=>setTab(t)}>
  {t[0].toUpperCase()+t.slice(1)}{t==='inbox'&&unread>0?' ('+unread+')':''}</button>)}
  <button className="btn ghost" onClick={async()=>{await fetch('/api/admin/logout',{method:'POST'});window.location.replace('/admin/login');}}>Log out</button></nav>
 {ro&&<p className="notice">Viewer role: read-only. Changes need an admin login.</p>}
 {data.role==='MARKETING_EDITOR'&&<p className="notice">Marketing editor: catalogue, campaign, banners and promos. Orders/returns/inbox are super-admin only.</p>}
 {msg&&<p role="status" className="muted">{msg}</p>}
 <div>{tab==='dashboard'&&<><h1>Dashboard</h1>
  <div className="statgrid"><div className="stat"><strong>{data.products.length}</strong><span>Live products</span></div>
  <div className="stat"><strong>{data.orders.length}</strong><span>Orders</span></div>
  <div className="stat"><strong>₹{revenue.toLocaleString('en-IN')}</strong><span>Revenue</span></div>
  <div className="stat"><strong>{low.length}</strong><span>Low-stock alerts</span></div></div>
  <h3>Sales by day</h3>{days.length===0?<p className="muted">No orders yet — sales will appear here from real orders only.</p>:
  <table><thead><tr><th>Day</th><th>Orders</th><th>Revenue</th></tr></thead><tbody>
  {days.map(([d,v])=><tr key={d}><td>{d}</td><td>{v.orders}</td><td>₹{v.revenue.toLocaleString('en-IN')}</td></tr>)}</tbody></table>}
  <h3>Low stock</h3>{low.length===0?<p className="muted">Nothing low.</p>:low.map((p:any)=><p key={p.id} className="lowstock">{p.name} — {p.stock} left</p>)}</>}
 {tab==='products'&&<><h1>Products</h1>
  <form className="adminform" onSubmit={saveProduct}><h3>{form.id?'Edit product':'Add product'}</h3>
  <label>Name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label>
  <label>Category<select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>
   {['women','men','essentials','accessories'].map(c=><option key={c}>{c}</option>)}</select></label>
  <label>Subcategory<input value={form.subcategory} onChange={e=>setForm({...form,subcategory:e.target.value})}/></label>
  <label>Price ₹<input type="number" min={1} required value={form.priceInr} onChange={e=>setForm({...form,priceInr:e.target.value})}/></label>
  <label>Stock<input type="number" min={0} required value={form.stock} onChange={e=>setForm({...form,stock:e.target.value})}/></label>
  <label>Colour<input value={form.colour} onChange={e=>setForm({...form,colour:e.target.value})}/></label>
  <label>Fabric<select value={form.fabric} onChange={e=>setForm({...form,fabric:e.target.value})}>
   {['Linen','Organic Cotton','Wool','Leather'].map(c=><option key={c}>{c}</option>)}</select></label>
  <label>Badge<input value={form.badge||''} placeholder="New / Bestseller / Limited" onChange={e=>setForm({...form,badge:e.target.value})}/></label>
  <label>Image path<input value={form.image} onChange={e=>setForm({...form,image:e.target.value})}/></label>
  <label>Sizes (comma separated)<input value={Array.isArray(form.sizes)?form.sizes.join(','):form.sizes} onChange={e=>setForm({...form,sizes:e.target.value})}/></label>
  <label>Description<textarea rows={3} value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></label>
  <label className="row"><input type="checkbox" checked={!!form.isNew} onChange={e=>setForm({...form,isNew:e.target.checked})}/> New arrival</label>
  <div className="row"><button className="btn" disabled={ro}>{form.id?'Save changes':'Add product'}</button>
  {form.id&&<button type="button" className="btn ghost" onClick={()=>setForm(EMPTY)}>Cancel edit</button>}</div></form>
  <input aria-label="Search products" placeholder="Search products…" value={query} onChange={e=>setQuery(e.target.value)}/>
  {data.products.filter((p:any)=>p.name.toLowerCase().includes(query.toLowerCase())).map((p:any)=>
  <div key={p.id} className="row adminrow"><span>{p.name} <span className="muted">· {p.category}</span></span>
  <label>₹<input type="number" defaultValue={p.priceInr} disabled={ro} style={{width:90}} onBlur={e=>post({action:'upsertProduct',product:{...p,priceInr:+e.target.value}})}/></label>
  <label>Stock <input type="number" defaultValue={p.stock} disabled={ro} style={{width:70}} onBlur={e=>post({action:'upsertProduct',product:{...p,stock:+e.target.value}})}/></label>
  <button disabled={ro} onClick={()=>{setForm(p);window.scrollTo({top:0,behavior:'smooth'});}}>Edit</button>
  <button disabled={ro} onClick={()=>{if(confirm('Delete '+p.name+'?'))post({action:'deleteProduct',id:p.id});}}>Delete</button></div>)}
  <p className="muted">Edits reflect on the storefront immediately. Bulk 350–400 SKU import runs from a product sheet via the seed script.</p></>}
 {tab==='banners'&&<><h1>Banners &amp; Offers</h1>{data.banners.map((b:any,i:number)=><div key={b.id} className="stack admincard">
  <label>Title<input defaultValue={b.title} disabled={ro} onBlur={e=>{const n=[...data.banners];n[i]={...b,title:e.target.value};post({action:'saveBanners',banners:n});}}/></label>
  <label>Text<input defaultValue={b.text} disabled={ro} onBlur={e=>{const n=[...data.banners];n[i]={...b,text:e.target.value};post({action:'saveBanners',banners:n});}}/></label>
  <label>Starts<input type="datetime-local" disabled={ro} defaultValue={(b.startsAt||'').slice(0,16)} onBlur={e=>{const n=[...data.banners];n[i]={...b,startsAt:e.target.value||undefined};post({action:'saveBanners',banners:n});}}/></label>
  <label>Ends<input type="datetime-local" disabled={ro} defaultValue={(b.endsAt||'').slice(0,16)} onBlur={e=>{const n=[...data.banners];n[i]={...b,endsAt:e.target.value||undefined};post({action:'saveBanners',banners:n});}}/></label>
  <label className="row"><input type="checkbox" checked={b.active} disabled={ro} onChange={e=>{const n=[...data.banners];n[i]={...b,active:e.target.checked};post({action:'saveBanners',banners:n});}}/> Active</label></div>)}
  <button className="btn ghost" disabled={ro} onClick={()=>post({action:'saveBanners',banners:[...data.banners,{id:'b'+Date.now(),title:'New banner',text:'',active:false}]})}>Add Banner</button>
  <p className="muted">Scheduled banners show only inside their start/end window.</p></>}
 {tab==='orders'&&<><h1>Orders</h1>{data.orders.length===0?<p className="muted">No orders yet.</p>:data.orders.map((o:any)=>
  <div key={o.id} className="admincard"><div className="row">
  <button className="linkbtn" aria-expanded={openOrder===o.id} onClick={()=>setOpenOrder(openOrder===o.id?null:o.id)}>{o.id}</button>
  <span>{o.customer.name} · ₹{o.totalInr.toLocaleString('en-IN')} · {o.payment}{o.demoMode?' (demo)':''}</span>
  <select aria-label={'Status for '+o.id} value={o.status} disabled={ro} onChange={e=>post({action:'orderStatus',id:o.id,status:e.target.value})}>
  {['Placed','Placed (COD)','Packed','Shipped','Delivered','Return Requested','Returned'].map(s=><option key={s}>{s}</option>)}</select></div>
  {openOrder===o.id&&<div><p className="muted">{o.customer.email} · {o.customer.phone} · {o.customer.city}, {o.customer.country} · {o.createdAt?new Date(o.createdAt).toLocaleString('en-IN'):''}</p>
  {o.items.map((i:any)=><p key={i.productId+i.size} className="row"><span>{i.name} · Size {i.size} × {i.qty}</span><span>₹{(i.priceInr*i.qty).toLocaleString('en-IN')}</span></p>)}
  <p className="row"><a className="btn ghost" href={'/admin/invoice/'+o.id} target="_blank" rel="noreferrer">Invoice (print/PDF)</a>
  <a className="btn ghost" href={'/admin/label/'+o.id} target="_blank" rel="noreferrer">Shipping label</a></p>
  <p className="row"><span>Discount / Shipping</span><span>−₹{(o.discount||0).toLocaleString('en-IN')} / ₹{(o.shipping||0).toLocaleString('en-IN')}</span></p></div>}
  </div>)}</>}
 {tab==='import'&&<><h1>Bulk Import (CSV)</h1>
  <p className="muted">Columns: name,category,subcategory,price_inr,stock,colour,fabric,image,sizes (XS|S|M),badge,is_new,description. Existing slugs update, new names import. <a href="/sample-products.csv" download>Download sample CSV</a></p>
  <form className="stack" onSubmit={async(e:any)=>{e.preventDefault();const f=e.target.elements.csvfile.files[0];if(!f)return;post({action:'importCsv',csv:await f.text()});}}>
  <input name="csvfile" type="file" accept=".csv,text/csv" required disabled={ro}/>
  <button className="btn" disabled={ro}>Import Products</button></form>
  <p className="muted">Validation report appears above after import. 350–400 SKU sheets import the same way.</p></>}
 {tab==='campaign'&&data.cms&&<><h1>Campaign Builder</h1>
  <form className="adminform" onSubmit={e=>{e.preventDefault();const f=new FormData(e.target as any);
   post({action:'saveCms',cms:{announcement:f.get('announcement'),heroHeadline:f.get('heroHeadline'),heroSub:f.get('heroSub'),heroCtaLabel:f.get('heroCtaLabel'),heroCtaHref:f.get('heroCtaHref'),flashSaleText:f.get('flashSaleText')}});}}>
  <label>Announcement bar<input name="announcement" defaultValue={data.cms.announcement} disabled={ro}/></label>
  <label>Hero headline<input name="heroHeadline" defaultValue={data.cms.heroHeadline} disabled={ro}/></label>
  <label>Hero sub-text<input name="heroSub" defaultValue={data.cms.heroSub} disabled={ro}/></label>
  <label>Hero CTA label<input name="heroCtaLabel" defaultValue={data.cms.heroCtaLabel} disabled={ro}/></label>
  <label>Hero CTA link<input name="heroCtaHref" defaultValue={data.cms.heroCtaHref} disabled={ro}/></label>
  <label>Flash sale strip (blank = hidden)<input name="flashSaleText" defaultValue={data.cms.flashSaleText} disabled={ro} placeholder="Flash sale: extra 10% with AURA10"/></label>
  <button className="btn" disabled={ro}>Save Campaign</button></form>
  <h3>Live preview</h3><div className="admincard"><div className="announce"><span>{data.cms.announcement}</span></div>
  <h2 style={{fontSize:30,margin:'12px 0 4px'}}>{data.cms.heroHeadline}</h2><p className="muted">{data.cms.heroSub}</p>
  <span className="btn">{data.cms.heroCtaLabel}</span>{data.cms.flashSaleText&&<p className="lowstock">{data.cms.flashSaleText}</p>}</div></>}
 {tab==='returns'&&<><h1>Returns &amp; Exchanges</h1>
  {(data.returns||[]).length===0?<p className="muted">No return requests yet.</p>:[...(data.returns||[])].reverse().map((r:any)=>
  <div key={r.id} className="admincard"><p><strong>{r.id}</strong> · {r.type} · order {r.orderId} · {r.email} · <span className="muted">{new Date(r.createdAt).toLocaleString('en-IN')}</span></p>
  <p>{r.reason}{r.size?' · new size '+r.size:''}</p>
  <p className="row"><span>Status: <strong>{r.status}</strong></span>
  <span><button disabled={!isSuper} onClick={()=>post({action:'returnStatus',id:r.id,status:'approved'})}>Approve</button>{' '}
  <button disabled={!isSuper} onClick={()=>post({action:'returnStatus',id:r.id,status:'rejected'})}>Reject</button></span></p></div>)}</>}
 {tab==='promos'&&<><h1>Promo Codes</h1>{data.promos.map((p:any,i:number)=><div key={p.code} className="admincard">
  <div className="row"><strong>{p.code}</strong><span>{p.percent}% off · used {p.usageCount||0}{p.maxUses?' / '+p.maxUses:''} times</span>
  <label className="row"><input type="checkbox" checked={p.active} disabled={ro} onChange={e=>{const n=[...data.promos];n[i]={...p,active:e.target.checked};post({action:'savePromos',promos:n});}}/> Active</label></div>
  <label>Starts (flash sale)<input type="datetime-local" disabled={ro} defaultValue={(p.startsAt||'').slice(0,16)} onBlur={e=>{const n=[...data.promos];n[i]={...p,startsAt:e.target.value||undefined};post({action:'savePromos',promos:n});}}/></label>
  <label>Expires<input type="date" disabled={ro} defaultValue={(p.expiresAt||'').slice(0,10)} onBlur={e=>{const n=[...data.promos];n[i]={...p,expiresAt:e.target.value||undefined};post({action:'savePromos',promos:n});}}/></label>
  <label>Max uses<input type="number" min={0} disabled={ro} defaultValue={p.maxUses||''} placeholder="Unlimited" onBlur={e=>{const n=[...data.promos];n[i]={...p,maxUses:e.target.value?+e.target.value:undefined};post({action:'savePromos',promos:n});}}/></label></div>)}
  <button className="btn ghost" disabled={ro} onClick={()=>{const code=prompt('New promo code');const percent=Number(prompt('Percent off'));if(code&&percent)post({action:'savePromos',promos:[...data.promos,{code:code.toUpperCase(),percent,active:true,usageCount:0}]});}}>Add Promo</button></>}
 {tab==='inbox'&&<><h1>Inbox</h1><h3>Contact messages</h3>
  {(data.messages||[]).length===0?<p className="muted">No messages yet.</p>:[...(data.messages||[])].reverse().map((m:any)=>
  <div key={m.id} className="admincard"><p><strong>{m.name}</strong> · {m.email} · <span className="muted">{new Date(m.createdAt).toLocaleString('en-IN')}{m.read?'':' · unread'}</span></p>
  <p>{m.message}</p><div className="row">{!m.read&&<button disabled={ro} onClick={()=>post({action:'markMessageRead',id:m.id})}>Mark read</button>}
  <button disabled={ro} onClick={()=>post({action:'deleteMessage',id:m.id})}>Delete</button></div></div>)}
  <h3>Newsletter signups ({(data.newsletter||[]).length})</h3>
  {(data.newsletter||[]).length===0?<p className="muted">No signups yet.</p>:[...(data.newsletter||[])].reverse().map((n:any)=>
  <div key={n.id} className="row adminrow"><span>{n.email}</span><span className="muted">{new Date(n.createdAt).toLocaleDateString('en-IN')}</span>
  <button disabled={ro} onClick={()=>post({action:'deleteNewsletter',id:n.id})}>Remove</button></div>)}</>}
 </div></div>;}
