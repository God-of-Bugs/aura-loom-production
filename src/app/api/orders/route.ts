import {NextRequest,NextResponse} from 'next/server'; import {readStore,writeStore,promoUsable,promoDiscount} from '@/lib/localStore'; import {rateLimited} from '@/lib/rateLimit';
import {FREE_SHIPPING_INR} from '@/lib/products';
export async function POST(req:NextRequest){
 if(rateLimited('order:'+(req.headers.get('x-forwarded-for')||'local'),20))return NextResponse.json({ok:false,error:'Too many requests'},{status:429});
 const body=await req.json().catch(()=>null); if(!body)return NextResponse.json({ok:false,error:'Invalid request'},{status:400});
 const cust=body.customer||{};
 if(!String(cust.name||'').trim()||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(cust.email||''))||String(cust.phone||'').replace(/\D/g,'').length<10||!String(cust.address||'').trim()||!String(cust.city||'').trim())
  return NextResponse.json({ok:false,error:'Please check name, email, 10-digit phone, address and city.'},{status:400});
 const store=readStore();
 // Server-side verification: prices and stock come from the catalogue, never from the browser.
 let subtotal=0; const items:any[]=[];
 for(const line of body.items||[]){const p=store.products.find(x=>x.id===line.productId);
  if(!p)return NextResponse.json({ok:false,error:'Unknown product'},{status:400});
  if(!Number.isInteger(line.qty)||line.qty<1||line.qty>10||!p.sizes.includes(line.size))return NextResponse.json({ok:false,error:'Invalid size or quantity for '+p.name},{status:400});
  if(p.stock<line.qty)return NextResponse.json({ok:false,error:p.name+' is low on stock'},{status:409});
  subtotal+=p.priceInr*line.qty; items.push({productId:p.id,name:p.name,size:line.size,qty:line.qty,priceInr:p.priceInr});}
 if(items.length===0)return NextResponse.json({ok:false,error:'Bag is empty'},{status:400});
 const promo=store.promos.find(x=>promoUsable(x)&&(body.promoCode?x.code===String(body.promoCode).toUpperCase():x.percent===Number(body.discountPercent)));
 const discount=promoDiscount(promo,subtotal);
 const shipping=subtotal>=FREE_SHIPPING_INR?0:199; const totalInr=subtotal-discount+shipping;
 const gateway=body.payment==='cod'?'cod':body.payment==='stripe'?'stripe':'razorpay';
 const demoMode=gateway==='stripe'?!process.env.STRIPE_SECRET_KEY:!process.env.RAZORPAY_KEY_ID;
 // Stock is reserved atomically with order creation (single-writer preview store; Postgres path uses a transaction + row locks, migration 003). Gateway webhook (/api/webhooks/*) verifies signature, then marks PAID; failed payment restocks. Oversell guard: stock check above runs before reservation.
 // No card data ever reaches this server.
 const order={id:'AL-'+(1001+store.orders.length),items,totalInr,shipping,discount,
  customer:{name:body.customer?.name,email:body.customer?.email,phone:body.customer?.phone,city:body.customer?.city,country:body.customer?.country},
  payment:gateway,paymentGateway:gateway,paymentStatus:gateway==='cod'?'cod_pending':'pending',currency:body.currency==='AED'?'AED':'INR',status:gateway==='cod'?'Placed (COD)':'Placed',demoMode,stockReserved:true,createdAt:new Date().toISOString()};
 for(const i of items){const p=store.products.find(x=>x.id===i.productId)!;p.stock-=i.qty;}
 if(promo)promo.usageCount=(promo.usageCount||0)+1;
 store.orders.push(order); writeStore(store);
 return NextResponse.json({ok:true,orderId:order.id,totalInr,shipping,discount,items,demoMode,createdAt:order.createdAt,status:order.status,payment:order.payment});}
