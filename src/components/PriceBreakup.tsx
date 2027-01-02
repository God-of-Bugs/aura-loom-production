'use client';
import {formatPrice,FREE_SHIPPING_INR,type Currency} from '@/lib/products';

/* Single source of truth for bag maths — drawer and checkout render this
   exact block, so the two totals can never drift apart.
   Shipping rule: free at/above FREE_SHIPPING_INR on the items subtotal
   (before promo), otherwise ₹199. Same rule the order API applies. */
export const SHIPPING_INR=199;
export function bagTotals(subtotal:number,promoPercent:number){
 const discount=promoPercent?Math.round(subtotal*promoPercent/100):0;
 const shipping=subtotal===0||subtotal>=FREE_SHIPPING_INR?0:SHIPPING_INR;
 return{discount,shipping,total:subtotal-discount+shipping};
}

export default function PriceBreakup({subtotal,promoCode,promoPercent,currency}:{
 subtotal:number;promoCode?:string;promoPercent:number;currency:Currency;
}){
 const{discount,shipping,total}=bagTotals(subtotal,promoPercent);
 return <div className="breakup" aria-label="Price details">
  <p className="breakup-row"><span>Items total</span>
   <span>{formatPrice(subtotal,currency)}</span></p>
  {discount>0&&<p className="breakup-row breakup-save">
   <span>Promo savings{promoCode?' ('+promoCode+')':''}</span>
   <span>−{formatPrice(discount,currency)}</span></p>}
  <p className="breakup-row"><span>Shipping</span>
   <span>{shipping===0?'Free':formatPrice(shipping,currency)}</span></p>
  <p className="breakup-row breakup-total"><span>To pay</span>
   <strong>{formatPrice(total,currency)}</strong></p>
  {discount>0&&<p className="breakup-note">You save {formatPrice(discount,currency)} with {promoCode}.</p>}
  <p className="breakup-note muted">Prices include taxes. Demo checkout — no real payment is taken.</p>
 </div>;
}
