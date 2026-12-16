import type { MetadataRoute } from 'next';
import { getArtworks, getCollections, getNews, getPages, getPolicies } from '@/lib/content';
import { site } from '@/lib/site';

const merged = ['abstract-intuitive-paintings', 'animal-pet-portrait-paintings', 'botanical-floral-paintings', 'landscapes-seascapes', 'portrait-paintings'];

export default function sitemap(): MetadataRoute.Sitemap {
  const u = (p: string) => site.url + p;
  const now = new Date();
  return [
    { url: u('/'), lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: u('/collections/all'), lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    ...getCollections().map((c) => ({ url: u(`/collections/${c.handle}`), lastModified: now, priority: 0.8 })),
    ...getArtworks().map((a) => ({
      url: u(`/products/${a.handle}`),
      lastModified: a.added ? new Date(a.added) : now,
      priority: a.status === 'available' ? 0.8 : 0.5,
      images: a.images.map((i) => u(i.src)),
    })),
    ...getPages().filter((p) => !merged.includes(p.handle)).map((p) => ({ url: u(`/pages/${p.handle}`), priority: 0.6 })),
    { url: u('/pages/faq'), priority: 0.6 },
    { url: u('/blogs/news'), priority: 0.5 },
    ...getNews().map((n) => ({ url: u(`/blogs/news/${n.handle}`), lastModified: new Date(n.data.date), priority: 0.4 })),
    ...getPolicies().map((p) => ({ url: u(`/policies/${p.handle}`), priority: 0.1 })),
  ];
}
