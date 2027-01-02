import Link from 'next/link'; import Image,{getImageProps} from 'next/image'; import type {CSSProperties} from 'react'; import {PRODUCTS} from '@/lib/products'; import ProductCard from '@/components/ProductCard'; import {readStore} from '@/lib/localStore';
export const revalidate=60; // ISR: homepage refreshes from CMS at most once a minute
export default function Home(){const fresh=PRODUCTS.filter(p=>p.isNew).slice(0,12);const cms=readStore().cms;
 const wide=getImageProps({src:'/images/hero.webp',alt:'AURA and LOOM campaign',width:1920,height:1280,sizes:'100vw',quality:85,priority:true}).props;
 const tall=getImageProps({src:'/images/campaign-mobile.webp',alt:'AURA and LOOM campaign',width:920,height:1088,sizes:'100vw',quality:85,priority:true}).props;
 const lookWide=getImageProps({src:'/images/hero.webp',alt:'Campaign photo: ivory linen co-ord set and olive linen overshirt',width:2288,height:1088,sizes:'(max-width:820px) 100vw, 760px',quality:85}).props;
 const lookTall=getImageProps({src:'/images/campaign-mobile.webp',alt:'Campaign photo: ivory linen co-ord set and olive linen overshirt',width:920,height:1088,sizes:'100vw',quality:85}).props;
 const cats=[['Women','/category/women','/images/women.webp','50% 12%'],['Men','/category/men','/images/men.webp','50% 18%'],['Essentials','/category/essentials','/images/products/e2.webp','50% 48%'],['Accessories','/category/accessories','/images/products/a1.webp','50% 55%']] as const;
 const look=PRODUCTS.filter(p=>['w2','m1'].includes(p.id));
 const spots:[number,number,number,number][]=[[66,46,29,46],[85,44,76,44]]; // [wide x,y, mobile-crop x,y] on each garment
 return <><section className="hero"><picture><source media="(max-width:560px)" srcSet={tall.srcSet} sizes="100vw"/><img {...wide} alt="AURA and LOOM campaign" fetchPriority="high"/></picture>
 <div className="copy"><h1>{cms.heroHeadline}</h1><p>{cms.heroSub}</p>
 <div className="hero-ctas"><Link className="btn" href={cms.heroCtaHref}>{cms.heroCtaLabel}</Link><Link className="btn ghost" href="/category/men">Shop Men</Link></div></div></section>
 {cms.flashSaleText&&<div className="announce" role="status"><span>{cms.flashSaleText}</span></div>}
 <section className="section"><h2>Shop by category</h2><div className="catstrip">
 {cats.map(([label,href,img,focal])=><Link key={label} className="catcard" href={href}><Image src={img} alt={label} width={900} height={1200} sizes="(max-width:820px) 38vw, 330px" style={{objectPosition:focal}} loading="lazy" quality={85}/><span>{label}</span></Link>)}
 </div></section>
 <section className="section shopby"><h2>Shop by fabric &amp; price</h2><div className="chips">
 {[['Linen','/shop?fabric=Linen'],['Organic Cotton','/shop?fabric='+encodeURIComponent('Organic Cotton')],['Wool','/shop?fabric=Wool'],['Under \u20B91,500','/shop?max=1500'],['\u20B91,500\u2013\u20B93,000','/shop?min=1500&max=3000'],['Above \u20B93,000','/shop?min=3000'],['New this season','/shop?sort=newest']].map(([label,href])=><Link key={label} className="chip" href={href} prefetch={false}>{label}</Link>)}
 </div></section>
 <section className="section"><h2>New this season</h2><div className="slider">{fresh.map(p=><ProductCard key={p.id} p={p}/>)}</div>
 <p className="loadmore"><Link className="btn ghost" href="/shop" prefetch={false}>View All Products</Link></p></section>
 <section className="section split craft"><div className="craft-copy"><p className="eyebrow">How our clothes are made</p><h2>Our Craft</h2>
 <p>Every AURA &amp; LOOM piece starts as natural fibre — linen, organic cotton or wool — woven in small batches on handlooms, then cut into easy silhouettes you can wear for years, not one season.</p>
 <ul className="craft-points"><li><strong>Natural fibres only</strong><span>No polyester blends; fabric sources are published.</span></li>
 <li><strong>Small-batch looms</strong><span>Woven slowly by hand, so no two pieces are machine-identical.</span></li>
 <li><strong>Made to last</strong><span>Simple cuts and honest stitching, designed to stay in your wardrobe.</span></li></ul>
 <Link className="btn olive" href="/pages/our-craft" prefetch={false}>Read our story</Link></div>
 <Image className="craft-img" src="/images/craft.webp" alt="Hands weaving natural fibre on a wooden handloom" width={1408} height={1760} sizes="(max-width:820px) 100vw, 600px" loading="lazy" quality={85}/></section>
 <section className="section"><h2>Shop the Look</h2><p className="look-sub">Tap the + on each outfit in the photo, or shop the two pieces below.</p><div className="look-grid">
 <div className="look"><picture><source media="(max-width:560px)" srcSet={lookTall.srcSet} sizes="100vw"/><img {...lookWide} alt="Campaign photo: ivory linen co-ord set and olive linen overshirt" loading="lazy"/></picture>
 {look.map((p,i)=><Link key={p.id} className="hotspot" style={{'--hx':spots[i][0]+'%', '--hy':spots[i][1]+'%', '--mx':spots[i][2]+'%', '--my':spots[i][3]+'%'} as CSSProperties} href={'/product/'+p.slug} prefetch={false} aria-label={'Shop '+p.name}>+</Link>)}</div>
 <div className="grid2">{look.map(p=><ProductCard key={p.id} p={p}/>)}</div></div></section>
 <section className="trust" aria-label="Why shop with us">
 <div><strong>Natural fibres</strong><span>Linen, organic cotton and wool, sources published.</span></div>
 <div><strong>Free express shipping</strong><span>On orders above ₹2,999, India and UAE.</span></div>
 <div><strong>15-day easy returns</strong><span>Returns and size exchange, no questions.</span></div>
 <div><strong>Honest demo checkout</strong><span>Try the full flow — no real money is taken yet.</span></div>
 </section></>;}
