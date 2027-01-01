import {NextRequest,NextResponse} from 'next/server'; import {readStore,writeStore} from '@/lib/localStore'; import {requireAdmin} from '@/lib/auth';
export async function GET(){const me=await requireAdmin();if(!me)return NextResponse.json({ok:false},{status:401});
 const s=readStore();return NextResponse.json({ok:true,role:me.role,products:s.products,banners:s.banners,promos:s.promos,orders:s.orders,newsletter:s.newsletter,messages:s.messages,cms:s.cms,returns:s.returns});}
export async function POST(req:NextRequest){const me=await requireAdmin();if(!me)return NextResponse.json({ok:false},{status:401});
 if(me.role==='viewer')return NextResponse.json({ok:false,error:'Viewer role is read-only.'},{status:403});
 const body=await req.json();const s=readStore();
 const editorAllowed=['upsertProduct','deleteProduct','saveBanners','savePromos','saveCms','importCsv'];
 if(me.role==='MARKETING_EDITOR'&&!editorAllowed.includes(body.action))
  return NextResponse.json({ok:false,error:'Marketing editor cannot change orders, returns or inbox.'},{status:403});
 if(body.action==='upsertProduct'){const i=s.products.findIndex(p=>p.id===body.product.id);
  if(i>=0)s.products[i]={...s.products[i],...body.product};else s.products.push(body.product);}
 if(body.action==='deleteProduct')s.products=s.products.filter(p=>p.id!==body.id);
 if(body.action==='saveBanners')s.banners=body.banners;
 if(body.action==='savePromos')s.promos=body.promos;
 if(body.action==='orderStatus'){const o=s.orders.find(x=>x.id===body.id);if(o)o.status=body.status;}
 if(body.action==='markMessageRead'){const m=s.messages.find(x=>x.id===body.id);if(m)m.read=true;}
 if(body.action==='deleteMessage')s.messages=s.messages.filter(x=>x.id!==body.id);
 if(body.action==='deleteNewsletter')s.newsletter=s.newsletter.filter(x=>x.id!==body.id);
 if(body.action==='saveCms')s.cms={...s.cms,...body.cms};
 if(body.action==='returnStatus'){const r=s.returns.find(x=>x.id===body.id);if(r){r.status=body.status;
   const o=s.orders.find((x:any)=>x.id===r.orderId);if(o)o.status=body.status==='approved'?'Return Approved':body.status==='rejected'?'Delivered':'Return Requested';}}
 if(body.action==='importCsv'){
   const rows=String(body.csv||'').split(/\r?\n/).filter((l:string)=>l.trim());
   const head=(rows.shift()||'').split(',').map((h:string)=>h.trim().toLowerCase());
   const need=['name','category','price_inr','stock'];
   const report={imported:0,updated:0,errors:[] as string[]};
   if(need.some(n=>!head.includes(n)))report.errors.push('Missing columns: '+need.filter(n=>!head.includes(n)).join(', '));
   else rows.forEach((line:string,idx:number)=>{
     const cells=line.split(',').map((c:string)=>c.trim());
     const get=(k:string)=>cells[head.indexOf(k)]||'';
     const name=get('name'),price=+get('price_inr'),stock=+get('stock');
     if(!name||!(price>0)||!(stock>=0)||!['women','men','essentials','accessories'].includes(get('category'))){
       report.errors.push('Row '+(idx+2)+': check name/category/price_inr/stock');return;}
     const slug=name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
     const existing=s.products.find(x=>x.slug===slug);
     const prod={id:existing?existing.id:('csv'+Date.now().toString(36)+idx),slug,name,category:get('category'),
       subcategory:get('subcategory')||'New',priceInr:price,colour:get('colour')||'Ivory',fabric:get('fabric')||'Linen',
       stock,isNew:get('is_new')==='true',badge:get('badge')||undefined,image:get('image')||'/images/products/w1.webp',
       sizes:(get('sizes')||'XS|S|M|L|XL|XXL').split('|').filter(Boolean),
       description:get('description')||'Natural fibres, cut easy and made honestly.',care:'Gentle machine wash cold. Dry in shade.'};
     if(existing){Object.assign(existing,prod);report.updated++;}else{s.products.push(prod as any);report.imported++;}
   });
   writeStore(s);return NextResponse.json({ok:true,report});}
 writeStore(s);return NextResponse.json({ok:true});}
