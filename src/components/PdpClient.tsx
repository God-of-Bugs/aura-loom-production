'use client';
import {useEffect,useState} from 'react'; import Link from 'next/link'; import Image from 'next/image';
import {PRODUCTS,formatPrice} from '@/lib/products'; import {useStore} from '@/components/StoreProvider'; import ProductCard from '@/components/ProductCard'; import RecentlyViewed,{recordView} from '@/components/RecentlyViewed'; import {track} from '@/lib/analytics';
const COLOURS:Record<string,string>={Terracotta:'#B4654A',Ivory:'#EFE9DC',Olive:'#6B7250',Ecru:'#E4DCC8',Sand:'#D6C3A3',Charcoal:'#333',White:'#fff',Brown:'#7A5230'};
export default function PdpClient({slug}:{slug:string}){
 const p=PRODUCTS.find(x=>x.slug===slug);const{add,currency}=useStore();const[size,setSize]=useState('M');const[shot,setShot]=useState(0);const[zoom,setZoom]=useState(false);const[guide,setGuide]=useState(false);const[unit,setUnit]=useState<'cm'|'in'>('cm');
 useEffect(()=>{if(p){recordView(p.id);track('ViewContent',{content_ids:[p.id],content_name:p.name,value:p.priceInr,currency:'INR'});}},[p]);
 if(!p)return <div className="wrap"><h1>Product not found</h1><Link href="/shop">Back to shop</Link></div>;
 const related=PRODUCTS.filter(x=>x.category===p.category&&x.id!==p.id).slice(0,6);
 const rows:[string,number,number][]=[['XS',84,66],['S',88,70],['M',92,74],['L',98,80],['XL',104,86],['XXL',110,92]];
 // Only this product's own photo — no generic gallery shots.
 const shots=[p.image];
 return <div className="wrap"><div className="pdp"><div>
 <button type="button" className={'zoomwrap'+(zoom?' zoomed':'')} aria-pressed={zoom} aria-label={zoom?'Zoom out':'Zoom in on product photo'} onClick={()=>setZoom(!zoom)} style={{border:0,padding:0,width:'100%',display:'block'}}>
 <Image className="main" src={shots[shot]} alt={p.name} width={585} height={660} sizes="(max-width:820px) 100vw, 640px" priority quality={90}/></button>
 <p className="muted">Tap photo to zoom.</p>
 {shots.length>1&&<div className="thumbs">{shots.map((src,i)=><button key={src+i} aria-pressed={shot===i} aria-label={'View photo '+(i+1)} onClick={()=>{setShot(i);setZoom(false);}}><Image src={src} alt="" width={152} height={192} sizes="76px" loading="lazy"/></button>)}</div>}</div>
 <div className="stickyinfo"><h1>{p.name}</h1><p className="price">{formatPrice(p.priceInr,currency)} <span className="muted">incl. taxes</span></p>
 <p><span className="swatch" style={{background:COLOURS[p.colour]||'#ccc'}}/>{p.colour} · {p.fabric}</p>
 <p className="muted">Model is 5'10&quot; wearing size M</p>
 {p.stock===0?<p className="lowstock">Sold out</p>:p.stock<=3?<p className="lowstock">Only {p.stock} left in stock</p>:<p className="muted">In stock, ships in 24 hours</p>}
 <div className="row"><strong>Size</strong><button className="linkbtn" onClick={()=>setGuide(true)}>Size Guide</button></div>
 <div className="sizes" role="radiogroup" aria-label="Size">{p.sizes.map(s=><button key={s} role="radio" aria-checked={s===size} className={s===size?'sel':''} onClick={()=>setSize(s)}>{s}</button>)}</div>
 <p className="pdp-add"><button className="btn" disabled={p.stock===0} onClick={()=>add(p,size)}>{p.stock===0?'Sold out':'Add to Bag'}</button></p>
  <div className="stickybar"><div><strong>{formatPrice(p.priceInr,currency)}</strong><span className="muted"> · Size {size}</span></div><button className="btn" disabled={p.stock===0} onClick={()=>add(p,size)}>{p.stock===0?'Sold out':'Add to Bag'}</button></div>
 <details open><summary>Description</summary><p>{p.description}</p></details>
 <details><summary>Fabric &amp; Care</summary><p>{p.fabric}. {p.care}</p></details>
 <details><summary>Shipping &amp; 15-Day Easy Returns</summary><p>Free express shipping above ₹2,999. 15-day easy returns and size exchange from delivery.</p></details>
 </div></div>
 <section aria-label="Delivery and returns"><h2>Delivery &amp; Returns</h2>
 <p className="muted">Free express shipping above ₹2,999 (₹199 below). India 3–5 business days, UAE 5–8. 15-day easy returns and size exchange. <Link href="/pages/delivery-returns">Full details</Link></p></section>
 <section aria-label="Reviews"><h2>Reviews</h2><p className="muted">No reviews yet for this piece. Reviews open with our first public drop — we would rather show none than invent some.</p></section>
 <h2>Complete the Look</h2><div className="grid">{related.slice(0,2).map(x=><ProductCard key={x.id} p={x}/>)}</div>
 <h2>You May Also Like</h2><div className="grid">{related.slice(2,6).map(x=><ProductCard key={x.id} p={x}/>)}</div>
 <RecentlyViewed exclude={p.id}/>
 {guide&&<div className="modal" role="dialog" aria-modal="true" aria-label="Size guide"><div><div className="row"><h3>Size Guide</h3><button onClick={()=>setGuide(false)}>Close</button></div>
 <div className="sizes"><button className={unit==='cm'?'sel':''} onClick={()=>setUnit('cm')}>cm</button><button className={unit==='in'?'sel':''} onClick={()=>setUnit('in')}>inches</button></div>
 <table className="guide-table"><thead><tr><th>Size</th><th>Chest</th><th>Waist</th></tr></thead><tbody>
 {rows.map(r=><tr key={r[0]}><td>{r[0]}</td><td>{unit==='cm'?r[1]:Math.round(r[1]/2.54*10)/10}</td><td>{unit==='cm'?r[2]:Math.round(r[2]/2.54*10)/10}</td></tr>)}
 </tbody></table></div></div>}</div>;}
