import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getArtworks, getArtwork, getCollection, excerpt } from '@/lib/content';
import { formatPrice, site } from '@/lib/site';
import Gallery from '@/components/Gallery';
import ArtworkSlider from '@/components/ArtworkSlider';
import Reviews from '@/components/Reviews';
import { AddToCart } from '@/components/Cart';
import JsonLd from '@/components/JsonLd';
import Track from '@/components/Track';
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
    .slice(0, 12);
  const crumbs = [{ name: 'Home', url: '/' }, ...(col ? [{ name: col.title, url: `/collections/${col.handle}` }] : [{ name: 'Art for sale', url: '/collections/all' }]), { name: a.title, url: `/products/${a.handle}` }];
  const facts: [string, string][] = [
    ['Size', a.size], ['Medium', a.medium], ['Surface', a.surface], ['Frame', a.frame], ['Year', a.year], ['Artist', site.artist], ['Authenticity', 'Original, signed by the artist'],
  ].filter(([, v]) => v) as [string, string][];
  const icon = (d: string) => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d={d} /></svg>;
  return (
    <>
    <div className="wrap">
      <JsonLd data={[...artworkLd(a), breadcrumbLd(crumbs)]} />
      <Track event="view_item" items={[{ item_id: a.handle, item_name: a.title, price: a.price, quantity: 1, ...(col ? { item_category: col.title } : {}) }]} extra={{ item_status: a.status }} />
      <nav className="breadcrumb" aria-label="Breadcrumb">
        {crumbs.map((c, i) => (
          <span key={c.url}>{i > 0 && ' / '}{i < crumbs.length - 1 ? <Link href={c.url}>{c.name}</Link> : c.name}</span>
        ))}
      </nav>
      <div className="product">
        <div><Gallery images={a.images} /></div>
        <div className="product-info">
          <h1>{a.title}</h1>
          <p className="price">{a.status === 'sold' ? <>Sold <span className="muted" style={{ fontSize: 14 }}>· was {formatPrice(a.price)}</span></> : formatPrice(a.price)}</p>
          <AddToCart sold={a.status === 'sold'} item={{ handle: a.handle, title: a.title, price: a.price, image: a.images[0]?.src || '', size: a.size }} />
          {a.status === 'sold' && (
            <p style={{ marginTop: 14 }}>
              This painting has found a home. Would you like something similar? <Link href="/pages/custom-oil-and-portrait-paintings-for-sale">Commission a painting</Link>.
            </p>
          )}
          <div className="prose" style={{ marginTop: 24 }} dangerouslySetInnerHTML={{ __html: a.html }} />
          <ul className="facts">{facts.map(([k, v]) => <li key={k}><span>{k}</span><span>{v}</span></li>)}</ul>
          <ul className="trust">
            <li>{icon('M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-.1M17 19a2 2 0 1 0 0-.1')}<span>Insured shipping: Netherlands €5.45, EU €18. Free pickup in Oud-Beijerland.</span></li>
            <li>{icon('M4 12a8 8 0 1 0 3-6.2M4 4v4h4')}<span>14-day right of withdrawal. <Link href="/policies/refund-policy">Returns</Link></span></li>
            <li>{icon('M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z')}<span>Signed original with certificate of authenticity.</span></li>
            <li>{icon('M12 21s-7-4.4-9.3-9A5.2 5.2 0 0 1 12 6.6 5.2 5.2 0 0 1 21.3 12C19 16.6 12 21 12 21z')}<span>2% of every sale goes to Alzheimer Nederland.</span></li>
            <li>{icon('M4 6h16v12H4zM4 7l8 6 8-6')}<span>Questions? <Link href="/pages/contact">Contact me</Link></span></li>
          </ul>
        </div>
      </div>
    </div>
      <ArtworkSlider title="You may also like" items={related} link={col ? { href: `/collections/${col.handle}`, label: `More ${col.title.toLowerCase()}` } : undefined} />
      <Reviews />
    </>
  );
}
