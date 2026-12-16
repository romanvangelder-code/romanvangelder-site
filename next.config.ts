import type { NextConfig } from 'next';
import shopifyRedirects from './content/shopify-redirects.json';

// 301-redirects zodat oude Shopify-links (en links uit Google) blijven werken.
const fromShopify = (shopifyRedirects as { source: string; destination: string }[])
  .filter((r) => !r.destination.includes('myshopify.com') && r.source !== r.destination)
  .map((r) => ({ source: r.source.replace(/[()?+*:]/g, (c) => '\\' + c), destination: r.destination.length > 1 ? r.destination.replace(/\/$/, '') : r.destination, permanent: true }));

const config: NextConfig = {
  trailingSlash: false,
  images: { qualities: [75, 85], formats: ['image/avif', 'image/webp'], minimumCacheTTL: 2678400 },
  // Testadressen op *.vercel.app niet laten indexeren door Google (alleen www.romanvangelder.com).
  async headers() {
    return [{ source: '/:path*', has: [{ type: 'host', value: '(?<h>.*)\\.vercel\\.app' }], headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] }];
  },
  async redirects() {
    return [
      ...fromShopify,
      // Shopify-specifieke URL-patronen
      { source: '/collections/:c/products/:p', destination: '/products/:p', permanent: true },
      { source: '/collections/:c/:tag', destination: '/collections/:c', permanent: true },
      { source: '/products/:p/:rest+', destination: '/products/:p', permanent: true },
      { source: '/blogs/news/tagged/:t', destination: '/blogs/news', permanent: true },
      { source: '/blogs/:b((?!news).*)', destination: '/blogs/news', permanent: true },
      { source: '/pages/abstract-intuitive-paintings', destination: '/collections/abstract-intuitive-paintings', permanent: true },
      { source: '/pages/animal-pet-portrait-paintings', destination: '/collections/animal-pet-portrait-paintings', permanent: true },
      { source: '/pages/botanical-floral-paintings', destination: '/collections/botanical-floral-paintings', permanent: true },
      { source: '/pages/landscapes-seascapes', destination: '/collections/landscape-seascape-paintings', permanent: true },
      { source: '/pages/portrait-paintings', destination: '/collections/portrait-paintings', permanent: true },
      { source: '/collections', destination: '/pages/collections', permanent: true },
      { source: '/cart', destination: '/checkout', permanent: false },
      { source: '/account/:path*', destination: '/', permanent: false },
      { source: '/policies/legal-notice', destination: '/policies/contact-information', permanent: true },
    ];
  },
};
export default config;
