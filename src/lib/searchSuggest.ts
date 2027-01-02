import {PRODUCTS,CATEGORIES,type Product} from './products';

/* Search suggestions (Phase 3, plan §3.1): pure, testable logic over the
   real 24-product catalogue. No fake trending data — "popular" chips are
   fabrics/categories that actually exist in stock. */

export type Suggestion={
 kind:'product'|'category'|'fabric'|'colour'|'query';
 label:string; sub?:string; href:string; image?:string; priceInr?:number;
};

export const POPULAR=['Linen','Dress','Olive','Hoodie','Tote','Organic Cotton'];

const norm=(s:string)=>s.toLowerCase().trim();

/* Score: exact name prefix > word prefix in name > substring anywhere in
   name/colour/fabric/category/subcategory. Every query token must match
   somewhere, so "olive linen" narrows instead of widening. */
export function scoreProduct(p:Product,q:string):number{
 const query=norm(q); if(!query)return 0;
 const name=norm(p.name);
 const hay=[p.name,p.colour,p.fabric,p.category,p.subcategory].join(' ').toLowerCase();
 const tokens=query.split(/\s+/);
 if(!tokens.every(t=>hay.includes(t)))return -1;
 let score=0;
 if(name.startsWith(query))score+=100;
 if(name.split(/\s+/).some(w=>w.startsWith(tokens[0])))score+=40;
 if(name.includes(query))score+=30;
 if(norm(p.colour)===query||norm(p.fabric)===query)score+=20;
 if(p.isNew)score+=2;
 if(p.stock>0)score+=1;
 return score;
}

export function suggest(query:string,items:Product[]=PRODUCTS,
 productLimit=5):Suggestion[]{
 const q=norm(query); if(!q)return [];
 const out:Suggestion[]=[];

 const products=items.map(p=>({p,s:scoreProduct(p,q)}))
  .filter(x=>x.s>=0)
  .sort((a,b)=>b.s-a.s||a.p.name.localeCompare(b.p.name))
  .slice(0,productLimit);
 for(const{p}of products)out.push({kind:'product',label:p.name,
  sub:p.colour+' · '+p.fabric,href:'/product/'+p.slug,image:p.image,
  priceInr:p.priceInr});

 for(const c of CATEGORIES)
  if(norm(c.label).startsWith(q)||c.slug.startsWith(q))
   out.push({kind:'category',label:c.label,sub:'Category',
    href:'/category/'+c.slug});

 const facet=(kind:'fabric'|'colour',values:string[],param:string)=>{
  for(const v of [...new Set(values)])
   if(norm(v).includes(q))
    if(!out.some(o=>o.kind===kind&&o.label===v))
     out.push({kind,label:v,sub:kind==='fabric'?'Fabric':'Colour',
      href:'/shop?'+param+'='+encodeURIComponent(v)});
 };
 facet('fabric',items.map(p=>p.fabric),'fabric');
 facet('colour',items.map(p=>p.colour),'colour');

 out.push({kind:'query',label:'Search for “'+query.trim()+'”',
  href:'/search?q='+encodeURIComponent(query.trim())});
 return out.slice(0,9);
}

const RECENT_KEY='al_recent_searches';
export function readRecent():string[]{
 try{const v=JSON.parse(localStorage.getItem(RECENT_KEY)||'[]');
  return Array.isArray(v)?v.filter(x=>typeof x==='string').slice(0,5):[];}
 catch{return [];}
}
export function saveRecent(q:string){
 const clean=q.trim(); if(clean.length<2)return;
 try{const next=[clean,...readRecent().filter(
   x=>x.toLowerCase()!==clean.toLowerCase())].slice(0,5);
  localStorage.setItem(RECENT_KEY,JSON.stringify(next));}catch{}
}
