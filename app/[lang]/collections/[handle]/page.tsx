import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getArtworks, getCollection, getCollections, artworksIn, getPage, excerpt, getHero } from '@/lib/content';
import PageHero from '@/components/PageHero';
import CollectionGrid from '@/components/CollectionGrid';
import CollectionsSlider from '@/components/CollectionsSlider';
import Reviews from '@/components/Reviews';
import JsonLd from '@/components/JsonLd';
import { breadcrumbLd, collectionLd } from '@/lib/schema';
import { marked } from 'marked';
import { dict, href, alternates, type Lang } from '@/lib/i18n';

type Props = { params: Promise<{ lang: string; handle: string }> };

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

function load(handle: string, lang: Lang) {
  if (handle === 'all') {
    const t = dict(lang).collection;
    return {
      c: { handle: 'all', title: t.allTitle, seoTitle: t.allSeoTitle, seoDescription: t.allSeoDescription, image: '', description: t.allDescription },
      items: getArtworks(lang),
    };
  }
  const c = getCollection(handle, lang);
  return c ? { c, items: artworksIn(handle, lang) } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle, lang: l } = await params;
  const lang = l as Lang;
  const d = load(handle, lang);
  if (!d) return {};
  return {
    title: d.c.seoTitle || `${d.c.title} | Roman van Gelder`,
    description: d.c.seoDescription || excerpt(d.c.description),
    alternates: alternates(lang, `/collections/${handle}`),
    openGraph: { images: d.items[0]?.images[0] ? [d.items[0].images[0].src] : undefined },
  };
}

export default async function CollectionPage({ params }: Props) {
  const { handle, lang: l } = await params;
  const lang = l as Lang;
  const t = dict(lang);
  const d = load(handle, lang);
  if (!d) notFound();
  const story = storyPage[handle] ? getPage(storyPage[handle], lang) : undefined;
  const [intro, ...rest] = d.c.description.split('\n\n');
  const items = d.items.map(({ handle, title, price, status, images, added, featured }) => ({ handle, title, price, status, images: images.slice(0, 6), added, featured }));
  return (
    <>
      <JsonLd data={[collectionLd(d.c, d.items, d.c.seoDescription || undefined, lang), breadcrumbLd([{ name: t.menu.home, url: href(lang, '/') }, { name: d.c.title, url: href(lang, `/collections/${handle}`) }])]} />
      <PageHero title={d.c.title} hero={getHero(`collections/${handle}`, lang)} />
      {intro && (
        <section className="page-band page-band-intro">
          <div className="wrap" dangerouslySetInnerHTML={{ __html: marked.parse(intro) as string }} />
        </section>
      )}
      <div className="wrap">
        <CollectionGrid items={items} />
      </div>
      {(rest.length > 0 || story) && (
        <div className="section prose narrow">
          {rest.length > 0 && <div dangerouslySetInnerHTML={{ __html: marked.parse(rest.join('\n\n')) as string }} />}
          {story && <div dangerouslySetInnerHTML={{ __html: story.html }} />}
        </div>
      )}
      <CollectionsSlider lang={lang} title={handle === 'all' ? t.common.shopByCollection : t.common.otherCollections} exclude={handle} />
      <Reviews lang={lang} />
    </>
  );
}
