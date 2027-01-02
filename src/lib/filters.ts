import type {Product} from '@/lib/products';

/* Unified PLP filter/sort logic — shared by Shop, Category and Search.
   All state lives in URL search params so it is shareable and the Back
   button from a product restores the exact filtered list.
   Multi-select facets are comma-separated: ?colour=Olive,Ivory&size=M,L
   Legacy params keep working: single values, ?min=&max= price bounds
   (home shop-by chips), ?category=, ?sub=, ?q=, sort low/high/newest. */

export type SortKey='recommended'|'newest'|'low'|'high';
export interface FilterState{
 category:string[];sub:string[];size:string[];colour:string[];
 fabric:string[];price:string[];inStock:boolean;
 min:number;max:number;sort:SortKey;q:string;
}

export const PRICE_BANDS=[
 {id:'under-1500',label:'Under ₹1,500',test:(p:number)=>p<1500},
 {id:'1500-3000',label:'₹1,500 – ₹3,000',test:(p:number)=>p>=1500&&p<=3000},
 {id:'above-3000',label:'Above ₹3,000',test:(p:number)=>p>3000},
] as const;

export const SIZE_ORDER=['XS','S','M','L','XL','XXL','One Size'];

const list=(v:string|null)=>v?v.split(',').map(s=>s.trim()).filter(Boolean):[];

export function parseFilters(sp:URLSearchParams):FilterState{
 const sortRaw=sp.get('sort')||'';
 const sort:SortKey=(['newest','low','high'].includes(sortRaw)?sortRaw:'recommended') as SortKey;
 const min=Number(sp.get('min'));const max=Number(sp.get('max'));
 return{
  category:list(sp.get('category')),sub:list(sp.get('sub')),
  size:list(sp.get('size')),colour:list(sp.get('colour')),
  fabric:list(sp.get('fabric')),price:list(sp.get('price')),
  inStock:sp.get('stock')==='1',
  min:min>0?min:0,max:max>0?max:0,
  sort,q:(sp.get('q')||'').trim(),
 };
}

/* Serialize back to params, preserving unrelated params already present.
   `keep` names params the preset owns (e.g. q on search) — never dropped. */
export function filtersToParams(f:FilterState,base:URLSearchParams):URLSearchParams{
 const sp=new URLSearchParams(base);
 const set=(k:string,v:string[])=>{if(v.length)sp.set(k,v.join(','));else sp.delete(k);};
 set('category',f.category);set('sub',f.sub);set('size',f.size);
 set('colour',f.colour);set('fabric',f.fabric);set('price',f.price);
 if(f.inStock)sp.set('stock','1');else sp.delete('stock');
 if(f.min>0)sp.set('min',String(f.min));else sp.delete('min');
 if(f.max>0)sp.set('max',String(f.max));else sp.delete('max');
 if(f.sort!=='recommended')sp.set('sort',f.sort);else sp.delete('sort');
 return sp;
}

const matchesQ=(p:Product,q:string)=>!q||
 [p.name,p.colour,p.fabric,p.category,p.subcategory].join(' ')
  .toLowerCase().includes(q.toLowerCase());

type Facet='category'|'sub'|'size'|'colour'|'fabric'|'price'|'inStock'|'bounds'|'q';

function matches(p:Product,f:FilterState,skip?:Facet):boolean{
 if(skip!=='q'&&!matchesQ(p,f.q))return false;
 if(skip!=='category'&&f.category.length&&!f.category.includes(p.category))return false;
 if(skip!=='sub'&&f.sub.length&&!f.sub.includes(p.subcategory))return false;
 if(skip!=='size'&&f.size.length&&!f.size.some(s=>p.sizes.includes(s)))return false;
 if(skip!=='colour'&&f.colour.length&&!f.colour.includes(p.colour))return false;
 if(skip!=='fabric'&&f.fabric.length&&!f.fabric.includes(p.fabric))return false;
 if(skip!=='price'&&f.price.length&&
   !f.price.some(id=>PRICE_BANDS.find(b=>b.id===id)?.test(p.priceInr)))return false;
 if(skip!=='bounds'&&((f.min>0&&p.priceInr<f.min)||(f.max>0&&p.priceInr>f.max)))return false;
 if(skip!=='inStock'&&f.inStock&&p.stock<=0)return false;
 return true;
}

export function applyFilters(items:Product[],f:FilterState):Product[]{
 const l=items.filter(p=>matches(p,f));
 switch(f.sort){
  case 'low':return[...l].sort((a,b)=>a.priceInr-b.priceInr);
  case 'high':return[...l].sort((a,b)=>b.priceInr-a.priceInr);
  case 'newest':return[...l].sort((a,b)=>Number(b.isNew)-Number(a.isNew));
  default: /* Recommended: in stock first, then new, catalogue order kept */
   return[...l].sort((a,b)=>
    Number(b.stock>0)-Number(a.stock>0)||Number(b.isNew)-Number(a.isNew));
 }
}

/* Option counts respect every other active facet, so a count never
   promises products the current selection cannot reach. */
export function facetCounts(items:Product[],f:FilterState,facet:Facet,
 values:string[],has:(p:Product,v:string)=>boolean):Record<string,number>{
 const pool=items.filter(p=>matches(p,f,facet));
 const out:Record<string,number>={};
 for(const v of values)out[v]=pool.filter(p=>has(p,v)).length;
 return out;
}

export const activeFilterCount=(f:FilterState)=>
 f.category.length+f.sub.length+f.size.length+f.colour.length+
 f.fabric.length+f.price.length+(f.inStock?1:0)+
 ((f.min>0||f.max>0)?1:0);

export const emptyFilters=(keepQ=''):FilterState=>({
 category:[],sub:[],size:[],colour:[],fabric:[],price:[],
 inStock:false,min:0,max:0,sort:'recommended',q:keepQ});
