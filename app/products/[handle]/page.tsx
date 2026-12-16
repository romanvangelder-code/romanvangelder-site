import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getArtworks, getArtwork, getCollection, excerpt } from '@/lib/content';
import { formatPrice, site } from '@/lib/site';
import Gallery from '@/components/Gallery';
import ArtworkCard from '@/components/ArtworkCard';
import { AddToCart } from '@/components/Cart';
import JsonLd from '@/components/JsonLd';
import { artworkLd, breadcrumbLd } from '@/lib/schema';

type Props = { params: Promise<{ handle: string }> };
export function generateStaticParams() {
  return getArtworks().map((a) => ({ handle: a.handle }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params;
  const a = getArtwork(handle);
  if (!a) return {};
  return {
    title: a.seoTitle || `${a.title} – Original Painting by ${site.artist}`,
    description: a.seoDescription || excerpt(a.text),
    alternates: { canonical: `/products/${a.handle}` },
    openGraph: { type: 'website', images: a.images.slice(0, 1).map((i) => ({ url: i.src, alt: i.alt })) },
  };
}

export default async function ProductPage({ params }: Props) {
  const { handle } = await params;
  const a = getArtwork(handle);
  if (!a) notFound();
  const col = a.collections[0] ? getCollection(a.collections[0]) : undefined;
  const related = getArtworks()
    .filter((x) => x.handle !== a.handle && x.collections.some((c) => a.collections.includes(c)))
    .sort((x, y) => (x.status === 'available' ? -1 : 1) - (y.status === 'available' ? -1 : 1))
    .slice(0, 4);
  const crumbs = [{ name: 'Home', url: '/' }, ...(col ? [{ name: col.title, url: `/collections/${col.handle}` }] : [{ name: 'Art for sale', url: '/collections/all' }]), { name: a.title, url: `/products/${a.handle}` }];
  const facts: [string, string][] = [
    ['Size', a.size], ['Medium', a.medium], ['Surface', a.surface], ['Frame', a.frame], ['Year', a.year], ['Artist', site.artist], ['Authenticity', 'Original, signed by the artist'],
  ].filter(([, v]) => v) as [string, string][];
  return (
    <div className="wrap">
      <JsonLd data={[...artworkLd(a), breadcrumbLd(crumbs)]} />
      <nav className="breadcrumb" aria-label="Breadcrumb">
        {crumbs.map((c, i) => (
          <span key={c.url}>{i > 0 && ' / '}{i < crumbs.length - 1 ? <Link href={c.url}>{c.name}</Link> : c.name}</span>
        ))}
      </nav>
      <div className="product">
        <Gallery images={a.images} />
        <div className="product-info">
          <h1 style={{ fontSize: 'clamp(2rem,4vw,3rem)' }}>{a.title}</h1>
          <p className="price">{a.status === 'sold' ? <>Sold <span className="muted" style={{ fontSize: 15 }}>(was {formatPrice(a.price)})</span></> : formatPrice(a.price)}</p>
          <AddToCart sold={a.status === 'sold'} item={{ handle: a.handle, title: a.title, price: a.price, image: a.images[0]?.src || '', size: a.size }} />
          {a.status === 'sold' && (
            <p style={{ marginTop: 12 }}>
              This painting has found a home. Would you like something similar? <Link href="/pages/custom-oil-and-portrait-paintings-for-sale">Commission a painting</Link>.
            </p>
          )}
          <ul className="facts">{facts.map(([k, v]) => <li key={k}><span>{k}</span><span>{v}</span></li>)}</ul>
          <div className="prose" dangerouslySetInnerHTML={{ __html: a.html }} />
          <p className="trust">
            Shipping: Netherlands €5.45 · EU €18 · free pickup in Oud-Beijerland. 14-day return policy. 2% of every sale goes to Alzheimer Nederland.
            Questions? <Link href={`/pages/contact`}>Contact me</Link>.
          </p>
        </div>
      </div>
      {related.length > 0 && (
        <section className="section">
          <h3>You may also like</h3>
          <div className="grid">{related.map((r) => <ArtworkCard key={r.handle} a={r} />)}</div>
        </section>
      )}
    </div>
  );
}
