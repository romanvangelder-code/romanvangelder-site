import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getArtworks, getArtwork, getCollection, excerpt } from '@/lib/content';
import { site } from '@/lib/site';
import { dict, href, alternates, formatPriceIn, locales, type Lang } from '@/lib/i18n';
import Gallery from '@/components/Gallery';
import ArtworkSlider from '@/components/ArtworkSlider';
import Reviews from '@/components/Reviews';
import { AddToCart } from '@/components/Cart';
import JsonLd from '@/components/JsonLd';
import Track from '@/components/Track';
import ArtworkEnquiry from '@/components/ArtworkEnquiry';
import { artworkLd, breadcrumbLd } from '@/lib/schema';

type Props = { params: Promise<{ lang: string; handle: string }> };
export function generateStaticParams() {
  return getArtworks().map((a) => ({ handle: a.handle }));
}

// Talen waarin dit schilderij vertaald is (voor hreflang). Een nieuw, nog niet vertaald werk staat alleen in het Engels in de zoekresultaten.
const langsFor = (handle: string) => locales.filter((l) => getArtwork(handle, l)?.translated);
export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle, lang: l } = await params;
  const lang = l as Lang;
  const a = getArtwork(handle, lang);
  if (!a) return {};
  const path = `/products/${a.handle}`;
  return {
    title: a.seoTitle || dict(lang).product.titleFallback(a.title),
    description: a.seoDescription || excerpt(a.text),
    // Niet-vertaald werk in een andere taal: verwijs Google naar de Engelse versie.
    alternates: a.translated ? alternates(lang, path, langsFor(handle)) : { canonical: path },
    openGraph: { type: 'website', images: a.images.slice(0, 1).map((i) => ({ url: i.src, alt: i.alt })) },
  };
}

export default async function ProductPage({ params }: Props) {
  const { handle, lang: l } = await params;
  const lang = l as Lang;
  const t = dict(lang);
  const p = t.product;
  const u = (x: string) => href(lang, x);
  const formatPrice = (n: number) => formatPriceIn(lang, n);
  const a = getArtwork(handle, lang);
  if (!a) notFound();
  const col = a.collections[0] ? getCollection(a.collections[0], lang) : undefined;
  const related = getArtworks(lang)
    .filter((x) => x.handle !== a.handle && x.collections.some((c) => a.collections.includes(c)))
    .sort((x, y) => (x.status === 'available' ? -1 : 1) - (y.status === 'available' ? -1 : 1))
    .slice(0, 12);
  const crumbs = [{ name: t.menu.home, url: u('/') }, ...(col ? [{ name: col.title, url: u(`/collections/${col.handle}`) }] : [{ name: t.menu.forSale, url: u('/collections/all') }]), { name: a.title, url: u(`/products/${a.handle}`) }];
  const facts: [string, string][] = [
    [p.size, a.size], [p.medium, a.medium], [p.surface, a.surface], [p.frame, a.frame], [p.year, a.year], [p.artist, site.artist], [p.authenticity, p.authenticityValue],
  ].filter(([, v]) => v) as [string, string][];
  const icon = (d: string) => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d={d} /></svg>;
  return (
    <>
    <div className="wrap">
      <JsonLd data={[...artworkLd(a, lang), breadcrumbLd(crumbs)]} />
      <Track event="view_item" items={[{ item_id: a.handle, item_name: getArtwork(a.handle)?.title || a.title, price: a.price, quantity: 1, ...(col ? { item_category: col.handle } : {}) }]} extra={{ item_status: a.status, language: lang }} />
      <nav className="breadcrumb" aria-label={p.breadcrumb}>
        {crumbs.map((c, i) => (
          <span key={c.url}>{i > 0 && ' / '}{i < crumbs.length - 1 ? <Link href={c.url}>{c.name}</Link> : c.name}</span>
        ))}
      </nav>
      <div className="product">
        <div><Gallery images={a.images} /></div>
        <div className="product-info">
          <h1>{a.title}</h1>
          <p className="price">{a.status === 'sold' ? <>{t.common.sold} <span className="muted" style={{ fontSize: 14 }}>· {t.common.was} {formatPrice(a.price)}</span></> : formatPrice(a.price)}</p>
          <AddToCart sold={a.status === 'sold'} item={{ handle: a.handle, title: a.title, price: a.price, image: a.images[0]?.src || '', size: a.size }} />
          <ArtworkEnquiry title={a.title} available={a.status !== 'sold'} />
          {a.status === 'sold' && (
            <p style={{ marginTop: 14 }}>
              {p.soldText} <Link href={u('/pages/custom-oil-and-portrait-paintings-for-sale')}>{p.commission}</Link>.
            </p>
          )}
          <div className="prose" style={{ marginTop: 24 }} dangerouslySetInnerHTML={{ __html: a.html }} />
          <ul className="facts">{facts.map(([k, v]) => <li key={k}><span>{k}</span><span>{v}</span></li>)}</ul>
          <ul className="trust">
            <li>{icon('M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-.1M17 19a2 2 0 1 0 0-.1')}<span>{p.shipping}</span></li>
            <li>{icon('M4 12a8 8 0 1 0 3-6.2M4 4v4h4')}<span>{p.returns} <Link href={u('/policies/refund-policy')}>{p.returnsLink}</Link></span></li>
            <li>{icon('M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z')}<span>{p.certificate}</span></li>
            <li>{icon('M12 21s-7-4.4-9.3-9A5.2 5.2 0 0 1 12 6.6 5.2 5.2 0 0 1 21.3 12C19 16.6 12 21 12 21z')}<span>{p.charity}</span></li>
            <li>{icon('M4 6h16v12H4zM4 7l8 6 8-6')}<span>{p.questions} <Link href={u('/pages/contact')}>{p.contactMe}</Link></span></li>
          </ul>
        </div>
      </div>
    </div>
      <ArtworkSlider title={p.youMayLike} items={related} link={col ? { href: u(`/collections/${col.handle}`), label: p.more(col.title) } : undefined} />
      <Reviews lang={lang} />
    </>
  );
}
