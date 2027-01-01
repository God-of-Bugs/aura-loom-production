export default function robots(){const base=process.env.NEXT_PUBLIC_SITE_URL||'https://aura-loom.example';
 return {rules:{userAgent:'*',allow:'/',disallow:['/admin','/api/','/checkout','/account','/order-confirmation']},sitemap:base+'/sitemap.xml'};}
