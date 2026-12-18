// Winkelstappen naar Google Analytics 4 (aanbevolen e-commerce-events).
// Er wordt alleen iets verstuurd als de bezoeker cookies heeft geaccepteerd.
// Komt een event binnen voordat gtag.js geladen is, dan staat het in de wachtrij (dataLayer).

export type GaItem = { item_id: string; item_name: string; price: number; quantity?: number; item_category?: string };

declare global {
  interface Window { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void }
}

export function track(event: string, params: Record<string, unknown> = {}) {
  if (typeof window === 'undefined') return;
  try {
    if (localStorage.getItem('rvg-consent') !== 'yes') return;
  } catch {
    return;
  }
  if (window.gtag) {
    window.gtag('event', event, params);
  } else {
    window.dataLayer = window.dataLayer || [];
    // eslint-disable-next-line prefer-rest-params
    (function gtag(..._args: unknown[]) { window.dataLayer!.push(arguments); })('event', event, params);
  }
}

export const toItem = (i: { handle: string; title: string; price: number }): GaItem => ({
  item_id: i.handle,
  item_name: i.title,
  price: i.price,
  quantity: 1,
});

export function trackItems(event: string, items: GaItem[], extra: Record<string, unknown> = {}) {
  const value = items.reduce((s, i) => s + i.price * (i.quantity ?? 1), 0);
  track(event, { currency: 'EUR', value, items, ...extra });
}
