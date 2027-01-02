import ContactForm from '@/components/ContactForm';
const PAGES:Record<string,[string,string]>={
 'about':['About AURA & LOOM','Contemporary sustainable fashion, designed in India and worn across India and the UAE. Natural fibres, honest making, silhouettes that last.'],
 'our-craft':['Our Craft','We work with small-batch looms and publish our fabric sources. Linen, organic cotton and wool, cut easy and made to be repaired, not replaced.'],
 'sustainability':['Sustainability Report','Our annual report covers fibre sourcing, dye processes, packaging and repair rates. The first full report publishes with the seasonal collection.'],
 'careers':['Careers','We hire slowly and kindly. Write to us with your portfolio and the role you want to grow into.'],
 'contact':['Contact','Send us a message with the form below — order help, sizing, anything else. We reply within one business day.'],
 'privacy':['Privacy Policy','We collect only what an order needs. Payment details never touch our servers; they stay with the payment gateway. Full policy text is finalised before any public launch.'],
 'faq':['Frequently Asked Questions',''],
 'delivery-returns':['Delivery & Returns',''],
 'terms':['Terms of Service','Prices include taxes where stated. 15-day easy returns. Full terms are finalised before any public launch.']};
export default async function Page({params}:{params:Promise<{slug:string}>}){const{slug}=await params;const p=PAGES[slug];
 if(!p)return <div className="wrap"><h1>Page not found</h1></div>;
 if(slug==='faq')return <div className="wrap"><h1>{p[0]}</h1><div className="faq">
  {[['How long does delivery take?','3–5 business days in India, 5–8 in the UAE. Free express shipping above ₹2,999.'],
   ['What is the return window?','15 days from delivery for returns and size exchange, unworn with tags.'],
   ['Is cash on delivery available?','Yes, COD is available in India. UPI, cards and netbanking run through Razorpay.'],
   ['How do sizes run?','True to size with a relaxed cut. Every product page has a size guide in cm and inches.'],
   ['Are prices tax-inclusive?','Yes, prices shown include taxes where applicable.'],
   ['Do you ship to the UK or Europe?','Not yet — UK/Europe is our next launch. Join the newsletter to hear first.']]
   .map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></div>;
 if(slug==='delivery-returns')return <div className="wrap"><h1>{p[0]}</h1><div className="faq">
  <details open><summary>Delivery</summary><p>Free express shipping on orders above ₹2,999; ₹199 below that. India 3–5 business days, UAE 5–8. You can track every order from the Account page with your email and order number.</p></details>
  <details><summary>Returns &amp; exchange</summary><p>15-day easy returns and size exchange from delivery. Items must be unworn with tags. Refunds go to the original payment method within 5–7 business days of pickup; COD orders are refunded by bank transfer.</p></details>
  <details><summary>Damaged or wrong item</summary><p>Message us within 48 hours of delivery with photos and we will replace or refund, your choice.</p></details></div></div>;
 if(slug==='contact')return <div className="wrap"><h1>{p[0]}</h1><p style={{maxWidth:720,lineHeight:1.7}}>{p[1]}</p><ContactForm/></div>;
 return <div className="wrap"><h1>{p[0]}</h1><p style={{maxWidth:720,lineHeight:1.7}}>{p[1]}</p></div>;}
