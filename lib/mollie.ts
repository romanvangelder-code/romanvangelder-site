import createMollieClient from '@mollie/api-client';

export function mollie() {
  const apiKey = process.env.MOLLIE_API_KEY;
  if (!apiKey) throw new Error('MOLLIE_API_KEY ontbreekt');
  return createMollieClient({ apiKey, ...(process.env.MOLLIE_API_ENDPOINT ? { apiEndpoint: process.env.MOLLIE_API_ENDPOINT } : {}) });
}

export const baseUrl = () =>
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
};
