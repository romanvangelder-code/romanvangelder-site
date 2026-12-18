import createMollieClient from '@mollie/api-client';

export function mollie() {
  const apiKey = process.env.MOLLIE_API_KEY;
  if (!apiKey) throw new Error('MOLLIE_API_KEY ontbreekt');
  return createMollieClient({ apiKey, ...(process.env.MOLLIE_API_ENDPOINT ? { apiEndpoint: process.env.MOLLIE_API_ENDPOINT } : {}) });
}

// Gebruik het adres waarop de klant de site bezoekt (www.romanvangelder.com of de vercel.app-testlink),
// zodat na de domeinverhuizing niets aangepast hoeft te worden. Alleen eigen hosts worden vertrouwd.
export const baseUrl = (req?: Request) => {
  const host = req?.headers.get('x-forwarded-host') || req?.headers.get('host') || '';
  if (/^(www\.)?romanvangelder\.com$|^romanvangelder-site[\w-]*\.vercel\.app$/.test(host)) return `https://${host}`;
  return fallbackUrl();
};

const fallbackUrl = () =>
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000');

export type OrderMeta = {
  ref: string;
  items: string[]; // handles
  name: string;
  email: string;
  phone?: string;
  address?: string;
  postalCode?: string;
  city?: string;
  country: string;
  pickup: boolean;
  shipping: number;
  notified?: boolean;
  lang?: string; // taal van de website tijdens de bestelling (en, nl, de, fr)
};
