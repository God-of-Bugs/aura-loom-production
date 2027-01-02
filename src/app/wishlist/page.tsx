'use client';
import Link from 'next/link'; import {PRODUCTS,CATEGORIES,type Product} from '@/lib/products';
import {useStore} from '@/components/StoreProvider';
import ProductCard from '@/components/ProductCard';

/* Wishlist (plan §3.8): move-to-bag with inline size picker, remove via
   the card heart, empty state with category chips. Saved on this device
   until accounts arrive with the database — said plainly, not faked. */
export default function Wishlist(){
 const{wishlist,add,toggleWish}=useStore();
 const items=PRODUCTS.filter(p=>wishlist.includes(p.id));
 const move=(p:Product,size:string)=>{add(p,size);toggleWish(p.id,true);};
 return <div className="wrap"><h1>Wishlist</h1>
 {items.length===0?<div className="empty"><p>Nothing saved yet.</p>
  <p className="muted">Tap the heart on any product and it will wait for you here.</p>
  <div className="chips" style={{justifyContent:'center'}}>
   {CATEGORIES.map(c=><Link key={c.slug} className="chip"
     href={'/category/'+c.slug}>{c.label}</Link>)}
  </div>
  <Link className="btn" href="/shop">Browse the collection</Link></div>
 :<><p className="muted">{items.length} saved {items.length===1?'piece':'pieces'} · saved on this device</p>
  <div className="grid">{items.map(p=><div key={p.id} className="wish-item">
   <ProductCard p={p}/>
   {p.stock===0
    ?<p className="muted wish-move-label">Sold out right now</p>
    :p.sizes.length===1
    ?<button className="btn ghost wish-move-btn"
       onClick={()=>move(p,p.sizes[0])}>Move to Bag</button>
    :<><p className="wish-move-label" id={'move-'+p.id}>Move to bag — pick a size</p>
      <div className="sizes" role="group" aria-labelledby={'move-'+p.id}>
       {p.sizes.map(s=><button key={s}
         aria-label={'Move '+p.name+' size '+s+' to bag'}
         onClick={()=>move(p,s)}>{s}</button>)}
      </div></>}
  </div>)}</div></>}
 </div>;
}
