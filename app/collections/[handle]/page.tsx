import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getArtworks, getCollection, getCollections, artworksIn, getPage, excerpt } from '@/lib/content';
import CollectionGrid from '@/components/CollectionGrid';
import CollectionsSlider from '@/components/CollectionsSlider';
import Reviews from '@/components/Reviews';
import JsonLd from '@/components/JsonLd';
import { breadcrumbLd, collectionLd } from '@/lib/schema';
import { marked } from 'marked';

type Props = { params: Promise<{ handle: string }> };

// Uitgebreide verhalen per collectie staan op de oude Shopify-pagina's; die tonen we onder de werken.
const storyPage: Record<string, string> = {
  'abstract-intuitive-paintings': 'abstract-intuitive-paintings',
  'animal-pet-portrait-paintings': 'animal-pet-portrait-paintings',
  'botanical-floral-paintings': 'botanical-floral-paintings',
  'landscape-seascape-paintings': 'landscapes-seascapes',
  'portrait-paintings': 'portrait-paintings',
};

export function generateStaticParams() {
  return [{ handle: 'all' }, ...getCollections().map((c) => ({ handle: c.handle }))];
}
export const dynamicParams = false;

function load(handle: string) {
  if (handle === 'all') {
    return {
      c: { handle: 'all', title: 'Original Paintings for Sale', seoTitle: 'Original Paintings for Sale | Roman van Gelder', seoDescription: 'Buy original paintings by Dutch artist Roman van Gelder: florals, landscapes, still lifes, animals and abstract art. Unique, signed and shipped across Europe.', image: '', description: 'All original paintings by Roman van Gelder. Every work is one of a kind, signed and ready to hang.' },
      items: getArtworks(),
    };
  }
  const c = getCollection(handle);
  return c ? { c, items: artworksIn(handle) } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params;
  const d = load(handle);
  if (!d) return {};
  return {
    title: d.c.seoTitle || `${d.c.title} | Roman van Gelder`,
    description: d.c.seoDescription || excerpt(d.c.description),
    alternates: { canonical: `/collections/${handle}` },
    openGraph: { images: d.items[0]?.images[0] ? [d.items[0].images[0].src] : undefined },
  };
}

export default async function CollectionPage({ params }: Props) {
  const { handle } = await params;
  const d = load(handle);
  if (!d) notFound();
  const story = storyPage[handle] ? getPage(storyPage[handle]) : undefined;
  const [intro, ...rest] = d.c.description.split('\n\n');
  const items = d.items.map(({ handle, title, price, status, images, added, featured }) => ({ handle, title, price, status, images: images.slice(0, 6), added, featured }));
  return (
    <>
      <JsonLd data={[collectionLd(d.c, d.items, d.c.seoDescription || undefined), breadcrumbLd([{ name: 'Home', url: '/' }, { name: d.c.title, url: `/collections/${handle}` }])]} />
      <section className="page-band">
        <div className="wrap">
          <h1>{d.c.title}</h1>
          {intro && <div dangerouslySetInnerHTML={{ __html: marked.parse(intro) as string }} />}
        </div>
      </section>
      <div className="wrap">
        <CollectionGrid items={items} />
      </div>
      {(rest.length > 0 || story) && (
        <div className="section prose narrow">
          {rest.length > 0 && <div dangerouslySetInnerHTML={{ __html: marked.parse(rest.join('\n\n')) as string }} />}
          {story && <div dangerouslySetInnerHTML={{ __html: story.html }} />}
        </div>
      )}
      <CollectionsSlider title={handle === 'all' ? 'Shop by collection' : 'Explore my other collections'} exclude={handle} />
      <Reviews />
    </>
  );
}
