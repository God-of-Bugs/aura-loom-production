import Link from 'next/link'; import Image,{getImageProps} from 'next/image'; import {PRODUCTS} from '@/lib/products'; import ProductCard from '@/components/ProductCard'; import CraftFigure from '@/components/CraftFigure'; import {readStore} from '@/lib/localStore';
export const revalidate=60; // ISR: homepage refreshes from CMS at most once a minute
export default function Home(){const fresh=PRODUCTS.filter(p=>p.isNew).slice(0,12);const cms=readStore().cms;
 const wide=getImageProps({src:'/images/hero.webp',alt:'AURA and LOOM campaign',width:1920,height:1280,sizes:'100vw',quality:90,priority:true}).props;
 const tall=getImageProps({src:'/images/women.webp',alt:'AURA and LOOM campaign',width:1152,height:2048,sizes:'100vw',quality:90,priority:true}).props;
 const cats=[['Women','/category/women','/images/women.webp'],['Men','/category/men','/images/men.webp'],['Essentials','/category/essentials','/images/products/e2.webp'],['Accessories','/category/accessories','/images/products/a1.webp']] as const;
 const look=PRODUCTS.slice(0,4);
 const spots:[number,number][]=[[38,32],[58,48],[30,68],[66,76]];
 return <><section className="hero"><picture><source media="(max-width:820px)" srcSet={tall.srcSet} sizes="100vw"/><img {...wide} alt="AURA and LOOM campaign" fetchPriority="high"/></picture>
 <div className="copy"><h1>{cms.heroHeadline}</h1><p>{cms.heroSub}</p>
 <div className="hero-ctas"><Link className="btn" href={cms.heroCtaHref}>{cms.heroCtaLabel}</Link><Link className="btn ghost" href="/category/men">Shop Men</Link></div></div></section>
 {cms.flashSaleText&&<div className="announce" role="status"><span>{cms.flashSaleText}</span></div>}
 <section className="section"><h2>Shop by category</h2><div className="catstrip">
 {cats.map(([label,href,img])=><Link key={label} className="catcard" href={href} prefetch={false}><Image src={img} alt={label} width={900} height={1200} sizes="(max-width:820px) 50vw, 330px" loading="lazy" quality={90}/><span>{label}</span></Link>)}
 </div></section>
 <section className="section shopby"><h2>Shop by fabric &amp; price</h2><div className="chips">
 {[['Linen','/shop?fabric=Linen'],['Organic Cotton','/shop?fabric='+encodeURIComponent('Organic Cotton')],['Wool','/shop?fabric=Wool'],['Under \u20B91,500','/shop?max=1500'],['\u20B91,500\u2013\u20B93,000','/shop?min=1500&max=3000'],['Above \u20B93,000','/shop?min=3000'],['New this season','/shop']].map(([label,href])=><Link key={label} className="chip" href={href} prefetch={false}>{label}</Link>)}
 </div></section>
 <section className="section"><h2>New this season</h2><div className="slider">{fresh.map(p=><ProductCard key={p.id} p={p}/>)}</div>
 <p className="loadmore"><Link className="btn ghost" href="/shop" prefetch={false}>View All Products</Link></p></section>
 <section className="section split"><Image src="/images/craft.webp" alt="Handloom weaving" width={900} height={1200} sizes="(max-width:820px) 100vw, 600px" loading="lazy" quality={90}/>
 <div><h2>Our Craft</h2><p>Every AURA &amp; LOOM piece starts with natural fibre and a weaver's hand. We work with small-batch looms, publish our fabric sources, and design silhouettes that stay in your wardrobe beyond one season.</p>
 <Link className="btn olive" href="/pages/our-craft" prefetch={false}>Read our story</Link><CraftFigure/></div></section>
 <section className="section"><h2>Shop the Look</h2><div className="look-grid">
 <div className="look"><Image src="/images/hero.webp" alt="Shop the look outfit" width={1440} height={900} sizes="(max-width:820px) 100vw, 760px" loading="lazy" quality={90}/>
 {look.map((p,i)=><Link key={p.id} className="hotspot" style={{left:spots[i][0]+'%',top:spots[i][1]+'%'}} href={'/product/'+p.slug} prefetch={false} aria-label={'Shop '+p.name}>+</Link>)}</div>
 <div className="grid2">{look.map(p=><ProductCard key={p.id} p={p}/>)}</div></div></section>
 <section className="trust" aria-label="Why shop with us">
 <div><strong>Natural fibres</strong><span>Linen, organic cotton and wool, sources published.</span></div>
 <div><strong>Free express shipping</strong><span>On orders above ₹2,999, India and UAE.</span></div>
 <div><strong>15-day easy returns</strong><span>Returns and size exchange, no questions.</span></div>
 <div><strong>Secure checkout</strong><span>Payments on Razorpay / Stripe hosted flows.</span></div>
 </section></>;}
