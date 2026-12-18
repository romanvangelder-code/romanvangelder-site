import { getArtworks, getCollections } from '@/lib/content';
import { site, shippingTable, handlingDays } from '@/lib/site';
import { href, locales, type Lang } from '@/lib/i18n';

// Productfeed voor Google Merchant Center (gratis productvermeldingen en Shopping-advertenties).
// Adressen: /merchant-feed/en.xml, /merchant-feed/nl.xml, /merchant-feed/de.xml, /merchant-feed/fr.xml
// Merchant Center haalt dit bestand elke dag op. Prijs, beschikbaarheid en verzendkosten komen uit
// dezelfde bestanden als de website, zodat ze altijd overeenkomen met de productpagina.
export const dynamic = 'force-static';

export function generateStaticParams() {
  return locales.map((l) => ({ file: `${l}.xml` }));
}

const esc = (s: string) =>
  s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const abs = (p: string) => (p.startsWith('http') ? p : site.url + encodeURI(p));
const tag = (name: string, value: string | number | undefined) => (value === undefined || value === '' ? '' : `<g:${name}>${esc(String(value))}</g:${name}>`);

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const lang = file.replace(/\.xml$/, '') as Lang;
  if (!locales.includes(lang)) return new Response('Not found', { status: 404 });

  const collections = Object.fromEntries(getCollections(lang).map((c) => [c.handle, c.title]));
  // Alleen beschikbare werken: een verkocht origineel komt niet meer terug op voorraad.
  const items = getArtworks(lang)
    .filter((a) => a.status === 'available' && a.images.length)
    .map((a) => {
      const link = site.url + href(lang, `/products/${a.handle}`);
      const title = (a.seoTitle || a.title).slice(0, 150);
      const details = [a.size, a.medium, a.surface].filter(Boolean).join(', ');
      const description = [a.text, details].filter(Boolean).join(' ').slice(0, 5000);
      const shipping = shippingTable
        .map(
          (s) =>
            `<g:shipping>${tag('country', s.country)}${tag('service', 'Standard')}${tag('price', `${s.price.toFixed(2)} EUR`)}` +
            `${tag('min_handling_time', handlingDays[0])}${tag('max_handling_time', handlingDays[1])}` +
            `${tag('min_transit_time', s.transitDays[0])}${tag('max_transit_time', s.transitDays[1])}</g:shipping>`,
        )
        .join('');
      return [
        '<item>',
        tag('id', a.handle),
        `<title>${esc(title)}</title>`,
        `<description>${esc(description)}</description>`,
        `<link>${esc(link)}</link>`,
        tag('image_link', abs(a.images[0].src)),
        ...a.images.slice(1, 11).map((i) => tag('additional_image_link', abs(i.src))),
        tag('availability', 'in_stock'),
        tag('price', `${a.price.toFixed(2)} EUR`),
        tag('condition', 'new'),
        tag('brand', site.artist),
        tag('identifier_exists', 'no'),
        tag('mpn', a.sku || undefined),
        tag('google_product_category', '500044'),
        tag('product_type', [collections[a.collections[0]], a.type].filter(Boolean).join(' > ')),
        tag('material', a.medium),
        shipping,
        '</item>',
      ].join('');
    });

  const xml =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel>' +
    `<title>${esc(site.name)}</title><link>${site.url}</link><description>${esc(site.description)}</description>` +
    items.join('\n') +
    '</channel></rss>\n';

  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
