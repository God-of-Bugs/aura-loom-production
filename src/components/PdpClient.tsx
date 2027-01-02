'use client';
import {useEffect,useRef,useState} from 'react'; import Link from 'next/link'; import Image from 'next/image';
import {PRODUCTS,CATEGORIES,formatPrice,FREE_SHIPPING_INR} from '@/lib/products';
import {useStore} from '@/components/StoreProvider'; import ProductCard from '@/components/ProductCard';
import RecentlyViewed,{recordView} from '@/components/RecentlyViewed'; import {track} from '@/lib/analytics';
import {useFocusTrap} from '@/components/useFocusTrap';
const COLOURS:Record<string,string>={Terracotta:'#B4654A',Ivory:'#EFE9DC',Olive:'#6B7250',Ecru:'#E4DCC8',Sand:'#D6C3A3',Charcoal:'#333',White:'#fff',Brown:'#7A5230'};

/* PDP (redesign plan §3.5): breadcrumb, no preselected size (wrong-size
   orders), wishlist button, honest delivery/returns line, sticky mobile
   buy bar. Single honest photo + zoom; slot ready for future images[]. */
export default function PdpClient({slug}:{slug:string}){
 const p=PRODUCTS.find(x=>x.slug===slug);
 const{add,currency,wishlist,toggleWish}=useStore();
 const[size,setSize]=useState('');const[zoom,setZoom]=useState(false);
 const[guide,setGuide]=useState(false);const[unit,setUnit]=useState<'cm'|'in'>('cm');
 const[sizeErr,setSizeErr]=useState(false);const sizesRef=useRef<HTMLDivElement>(null);
 const guideRef=useFocusTrap(guide,()=>setGuide(false));
 useEffect(()=>{if(p){recordView(p.id);
  track('ViewContent',{content_ids:[p.id],content_name:p.name,value:p.priceInr,currency:'INR'});}},[p]);
 if(!p)return <div className="wrap"><h1>Product not found</h1><Link href="/shop">Back to shop</Link></div>;
 const catLabel=CATEGORIES.find(c=>c.slug===p.category)?.label||p.category;
 const wished=wishlist.includes(p.id);
 const oneSize=p.sizes.length===1;
 const tryAdd=()=>{
  if(p.stock===0)return;
  if(!oneSize&&!size){setSizeErr(true);
   sizesRef.current?.scrollIntoView({behavior:'smooth',block:'center'});
   sizesRef.current?.querySelector('button')?.focus({preventScroll:true});
   return;}
  setSizeErr(false);add(p,oneSize?p.sizes[0]:size);};
 const related=PRODUCTS.filter(x=>x.category===p.category&&x.id!==p.id);
 const alsoLike=PRODUCTS.filter(x=>x.category!==p.category&&x.isNew).slice(0,4);
 const rows:[string,number,number][]=[['XS',84,66],['S',88,70],['M',92,74],['L',98,80],['XL',104,86],['XXL',110,92]];

 return <div className="wrap">
 <nav className="crumb muted" aria-label="Breadcrumb">
  <Link href="/">Home</Link> / <Link href={'/category/'+p.category}>{catLabel}</Link>
  {' / '}<Link href={'/category/'+p.category+'?sub='+encodeURIComponent(p.subcategory)}>{p.subcategory}</Link>
  {' / '}<span aria-current="page">{p.name}</span></nav>
 <div className="pdp"><div>
 <button type="button" className={'zoomwrap'+(zoom?' zoomed':'')} aria-pressed={zoom}
  aria-label={zoom?'Zoom out':'Zoom in on product photo'} onClick={()=>setZoom(!zoom)}
  style={{border:0,padding:0,width:'100%',display:'block'}}>
 <Image className="main" src={p.image} alt={p.name} width={585} height={660}
  sizes="(max-width:820px) 100vw, 640px" priority quality={85}
  style={{objectPosition:p.focal||'center top'}}/></button>
 <p className="muted">Tap photo to zoom.</p></div>

 <div className="stickyinfo">
 <h1>{p.name}</h1>
 <p className="price pdp-price">{formatPrice(p.priceInr,currency)+' '}
  <span className="muted">incl. taxes</span></p>
 <p className="muted pdp-ship-line">
  {p.priceInr>=FREE_SHIPPING_INR
   ?'Free express shipping on this piece'
   :'Free express shipping above '+formatPrice(FREE_SHIPPING_INR,currency)}
  {' · 15-day easy returns'}</p>
 <p><span className="swatch" style={{background:COLOURS[p.colour]||'#ccc'}}/>
  {p.colour} · {p.fabric}</p>
 {!oneSize&&<p className="muted">Model is 5'10&quot; wearing size M</p>}
 {p.stock===0?<p className="lowstock">Sold out</p>
  :p.stock<=3?<p className="lowstock">{'Only '+p.stock+' left in stock'}</p>
  :<p className="muted">In stock, ships in 24 hours</p>}

 {!oneSize&&<>
 <div className="row"><strong>Size{size?' — '+size:''}</strong>
  <button className="linkbtn" onClick={()=>setGuide(true)}>Size Guide</button></div>
 <div ref={sizesRef} className={'sizes'+(sizeErr?' sizes-err':'')}
  role="radiogroup" aria-label="Size" aria-invalid={sizeErr||undefined}>
  {p.sizes.map(s=><button key={s} role="radio" aria-checked={s===size}
   className={s===size?'sel':''}
   onClick={()=>{setSize(s);setSizeErr(false);}}>{s}</button>)}</div>
 {sizeErr
  ?<p className="lowstock" role="alert">Please select a size first.</p>
  :!size&&<p className="muted">Select a size</p>}
 </>}

 <div className="pdp-actions">
  <button className="btn pdp-add-btn" disabled={p.stock===0} onClick={tryAdd}>
   {p.stock===0?'Sold out':'Add to Bag'}</button>
  <button className="btn ghost pdp-wish-btn" aria-pressed={wished}
   aria-label={wished?'Remove '+p.name+' from wishlist':'Add '+p.name+' to wishlist'}
   onClick={()=>toggleWish(p.id)}>
   <span key={String(wished)} className="wish-heart" aria-hidden="true">{wished?'♥':'♡'}</span> {wished?'Wishlisted':'Wishlist'}</button>
 </div>

 <div className="pdp-delivery">
  <p><strong>Delivery &amp; returns</strong></p>
  <ul>
   <li>Free express shipping above {formatPrice(FREE_SHIPPING_INR,currency)} (₹199 below)</li>
   <li>India 3–5 business days · UAE 5–8 business days</li>
   <li>15-day easy returns and size exchange from delivery</li>
  </ul>
  <p className="muted"><Link href="/pages/delivery-returns">Full delivery &amp; returns details</Link></p>
 </div>

 <div className="stickybar">
  <div><strong>{formatPrice(p.priceInr,currency)}</strong>
   <span className="muted"> · {oneSize?'One Size':size?'Size '+size:'Select size'}</span></div>
  <button className="btn" disabled={p.stock===0} onClick={tryAdd}>
   {p.stock===0?'Sold out':'Add to Bag'}</button></div>

 <details open><summary>Description</summary><p>{p.description}</p></details>
 <details><summary>Fabric &amp; Care</summary><p>{p.fabric}. {p.care}</p></details>
 <details><summary>Shipping &amp; 15-Day Easy Returns</summary>
  <p>Free express shipping above ₹2,999. 15-day easy returns and size exchange from delivery.</p></details>
 </div></div>

 <section aria-label="Reviews"><h2>Reviews</h2>
 <p className="muted">No reviews yet for this piece. Reviews open with our first public drop — we would rather show none than invent some.</p></section>
 <h2>Complete the Look</h2>
 <div className="grid">{related.slice(0,2).map(x=><ProductCard key={x.id} p={x}/>)}</div>
 <h2>You May Also Like</h2>
 <div className="grid">{alsoLike.map(x=><ProductCard key={x.id} p={x}/>)}</div>
 <RecentlyViewed exclude={p.id}/>
 {guide&&<div className="modal" onClick={()=>setGuide(false)}><div ref={guideRef as any} role="dialog" aria-modal="true" aria-label="Size guide" onClick={e=>e.stopPropagation()}>
  <div className="row"><h3>Size Guide</h3><button autoFocus onClick={()=>setGuide(false)}>Close</button></div>
  <div className="sizes">
   <button className={unit==='cm'?'sel':''} onClick={()=>setUnit('cm')}>cm</button>
   <button className={unit==='in'?'sel':''} onClick={()=>setUnit('in')}>inches</button></div>
  <table className="guide-table"><thead><tr><th>Size</th><th>Chest</th><th>Waist</th></tr></thead>
  <tbody>{rows.map(r=><tr key={r[0]}><td>{r[0]}</td>
   <td>{unit==='cm'?r[1]:Math.round(r[1]/2.54*10)/10}</td>
   <td>{unit==='cm'?r[2]:Math.round(r[2]/2.54*10)/10}</td></tr>)}</tbody></table>
 </div></div>}
 </div>;
}
