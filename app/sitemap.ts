import type { MetadataRoute } from 'next';
import { getArtworks, getArtwork, getCollections, getNews, getArticle, getPages, getPolicies } from '@/lib/content';
import { site } from '@/lib/site';
import { locales, href, hreflang, newsLangs, type Lang } from '@/lib/i18n';

const merged = ['abstract-intuitive-paintings', 'animal-pet-portrait-paintings', 'botanical-floral-paintings', 'landscapes-seascapes', 'portrait-paintings'];

type Entry = MetadataRoute.Sitemap[number];
const u = (p: string) => site.url + p;

// Eén regel per taalversie, met verwijzingen naar alle andere taalversies (hreflang) zodat Google ze aan elkaar koppelt.
function multi(path: string, langs: readonly Lang[], extra: Omit<Entry, 'url'> = {}): Entry[] {
  const languages: Record<string, string> = Object.fromEntries(langs.map((l) => [hreflang[l], u(href(l, path))]));
  if (langs.length > 1) languages['x-default'] = u(path);
  return langs.map((l) => ({ url: u(href(l, path)), ...extra, ...(langs.length > 1 ? { alternates: { languages } } : {}) }));
}

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    ...multi('/', locales, { lastModified: now, changeFrequency: 'weekly', priority: 1 }),
    ...multi('/collections/all', locales, { lastModified: now, changeFrequency: 'weekly', priority: 0.9 }),
    ...getCollections().flatMap((c) => multi(`/collections/${c.handle}`, locales, { lastModified: now, priority: 0.8 })),
    ...getArtworks().flatMap((a) =>
      multi(`/products/${a.handle}`, locales.filter((l) => getArtwork(a.handle, l)?.translated), {
        lastModified: a.added ? new Date(a.added) : now,
        priority: a.status === 'available' ? 0.8 : 0.5,
        images: a.images.map((i) => u(i.src)),
      }),
    ),
    ...getPages().filter((p) => !merged.includes(p.handle)).flatMap((p) => multi(`/pages/${p.handle}`, locales, { priority: 0.6 })),
    ...multi('/pages/faq', locales, { priority: 0.6 }),
    ...multi('/gift-card', locales, { priority: 0.7 }),
    ...multi('/blogs/news', newsLangs, { priority: 0.5 }),
    ...getNews().flatMap((n) =>
      multi(`/blogs/news/${n.handle}`, newsLangs.filter((l) => getArticle(n.handle, l)), { lastModified: new Date(n.data.date), priority: 0.4 }),
    ),
    ...getPolicies().flatMap((p) => multi(`/policies/${p.handle}`, locales.filter((l) => getPolicies(l).some((x) => x.handle === p.handle)), { priority: 0.1 })),
  ];
}
