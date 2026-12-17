import { getArtworks, getCollections, getFaq, artworksIn } from '@/lib/content';
import { site, formatPrice } from '@/lib/site';

// llms.txt: een korte, feitelijke samenvatting voor AI-zoekmachines (GEO).
export const dynamic = 'force-static';

export function GET() {
  const works = getArtworks();
  const available = works.filter((w) => w.status === 'available');
  const lines = [
    `# ${site.name}`,
    '',
    `> ${site.artist} is a self-taught Dutch painter, born in Rotterdam and based in Oud-Beijerland, the Netherlands. He paints colourful, layered, semi-realistic oil paintings of flowers, landscapes, still lifes and pet portraits, alongside smaller abstract acrylic works, and takes commissions from photos. ${site.charity}`,
    '',
    `- Website: ${site.url}`,
    `- Contact: ${site.email}`,
    `- Based in: Oud-Beijerland, South Holland, the Netherlands`,
    `- Exhibitions: EuropArtFair (MECC Maastricht, 2025), National Art Days Gorinchem (2025), Artist Meeting Knokke (Belgium), Hoeksche Waard Town Hall (2026)`,
    `- Member of NABK (Dutch association of visual artists)`,
    `- Languages: English (${site.url}), Dutch (${site.url}/nl), German (${site.url}/de), French (${site.url}/fr)`,
    `- Shipping: Netherlands €5.45, EU €18, selected countries outside the EU €19.95, free pickup in Oud-Beijerland. 14-day returns.`,
    '',
    '## Key pages',
    `- [Artist bio](${site.url}/pages/about-me-details): who Roman van Gelder is`,
    `- [Artist statement](${site.url}/pages/about-me): why he paints`,
    `- [Commissions](${site.url}/pages/custom-oil-and-portrait-paintings-for-sale): custom paintings from your photo, from €250`,
    `- [Pet portraits](${site.url}/pages/custom-pet-portraits-from-photos)`,
    `- [FAQ](${site.url}/pages/faq)`,
    `- [All paintings for sale](${site.url}/collections/all)`,
    '',
    '## Collections',
    ...getCollections().map((c) => `- [${c.title}](${site.url}/collections/${c.handle}): ${artworksIn(c.handle).length} works`),
    '',
    `## Available original paintings (${available.length})`,
    ...available.map((w) => `- [${w.title}](${site.url}/products/${w.handle}): ${[w.type, w.size, w.surface, w.year].filter(Boolean).join(', ')}. ${formatPrice(w.price)}`),
    '',
    '## FAQ',
    ...getFaq().flatMap((f) => [`### ${f.q}`, f.a, '']),
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
