import './globals.css'; import {Cormorant_Garamond,Inter} from 'next/font/google'; import Analytics from '@/components/Analytics'; import {readStore,activeBanners} from '@/lib/localStore'; import Header from '@/components/Header'; import Footer from '@/components/Footer';
import StoreProvider from '@/components/StoreProvider'; import CartDrawer from '@/components/CartDrawer'; import WhatsAppButton from '@/components/WhatsAppButton'; import BottomNav from '@/components/BottomNav';
const cormorant=Cormorant_Garamond({subsets:['latin'],weight:['400','500','600'],display:'swap',variable:'--font-cormorant',preload:true});
const inter=Inter({subsets:['latin'],display:'swap',variable:'--font-inter',preload:true});
export const viewport={width:'device-width',initialScale:1,themeColor:'#FAF9F6'};
const SITE=process.env.NEXT_PUBLIC_SITE_URL||'https://aura-loom.example';
export const metadata={metadataBase:new URL(SITE),title:{default:'AURA & LOOM — Sustainable Fashion',template:'%s · AURA & LOOM'},
 description:'Contemporary sustainable fashion in linen, organic cotton and wool. Stores in Mumbai, Delhi, Bengaluru and Dubai.',
 alternates:{canonical:'/'},
 openGraph:{type:'website',siteName:'AURA & LOOM',title:'AURA & LOOM — Sustainable Fashion',description:'Linen, organic cotton and wool — cut easy, made honestly.',images:['/images/hero.webp']},
 twitter:{card:'summary_large_image',title:'AURA & LOOM',description:'Contemporary sustainable fashion.',images:['/images/hero.webp']}};
export default function RootLayout({children}:{children:React.ReactNode}){
 const store=readStore();const banner=activeBanners(store)[0];
 return <html lang="en" className={cormorant.variable+' '+inter.variable}><body><StoreProvider><Header announcement={banner?banner.text:undefined}/><a className="skip" href="#main">Skip to content</a><main id="main">{children}</main><Footer/><BottomNav/><CartDrawer/>
 <WhatsAppButton/><Analytics/></StoreProvider></body></html>;}
