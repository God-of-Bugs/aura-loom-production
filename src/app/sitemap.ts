import {PRODUCTS,CATEGORIES} from '@/lib/products';
export default function sitemap(){const base=process.env.NEXT_PUBLIC_SITE_URL||'https://aura-loom.example';
 const statics=['','/shop','/stores','/wishlist','/pages/about','/pages/our-craft','/pages/sustainability','/pages/faq','/pages/delivery-returns','/pages/contact','/pages/privacy','/pages/terms'];
 return [...statics.map(u=>({url:base+u,changeFrequency:'weekly' as const,priority:u===''?1:0.7})),
  ...CATEGORIES.map(c=>({url:base+'/category/'+c.slug,changeFrequency:'weekly' as const,priority:0.9})),
  ...PRODUCTS.map(p=>({url:base+'/product/'+p.slug,changeFrequency:'weekly' as const,priority:0.8}))];}
