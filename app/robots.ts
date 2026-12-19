import type { MetadataRoute } from 'next';
import { site } from '@/lib/site';

export default function robots(): MetadataRoute.Robots {
  // Alleen de echte site (productie) mag geïndexeerd worden, niet de Vercel-previews.
  const isProd = process.env.VERCEL_ENV ? process.env.VERCEL_ENV === 'production' : true;
  if (!isProd) return { rules: { userAgent: '*', disallow: '/' } };
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/checkout', '/order', '/api/', '/search', '/keystatic'] }],
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  };
}
