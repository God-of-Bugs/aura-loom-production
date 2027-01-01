// GA4 + Meta Pixel event hooks. Env-gated: no IDs = no scripts, no events sent.
declare global { interface Window { gtag?: (...a: any[]) => void; fbq?: (...a: any[]) => void; dataLayer?: any[] } }
export type FunnelEvent = 'ViewContent' | 'AddToCart' | 'InitiateCheckout' | 'Purchase';
const GA4_NAMES: Record<FunnelEvent, string> = { ViewContent: 'view_item', AddToCart: 'add_to_cart', InitiateCheckout: 'begin_checkout', Purchase: 'purchase' };
export function track(event: FunnelEvent, data: Record<string, any> = {}) {
  if (typeof window === 'undefined') return;
  if (process.env.NEXT_PUBLIC_GA4_ID && window.gtag) window.gtag('event', GA4_NAMES[event], data);
  if (process.env.NEXT_PUBLIC_META_PIXEL_ID && window.fbq) window.fbq('track', event, data);
}
