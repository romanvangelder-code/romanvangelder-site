import type { Metadata } from 'next';
import Link from 'next/link';
import { dict, href, alternates, locales, type Lang } from '@/lib/i18n';
import { site } from '@/lib/site';
import { breadcrumbLd } from '@/lib/schema';
import JsonLd from '@/components/JsonLd';
import GiftCardForm from './GiftCardForm';
import { giftAmounts } from '@/lib/giftcard';

type Props = { params: Promise<{ lang: string }> };
export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = (await params).lang as Lang;
  const g = dict(lang).gift;
  return {
    title: g.metaTitle,
    description: g.metaDesc,
    alternates: alternates(lang, '/gift-card'),
    openGraph: { type: 'website', images: [{ url: '/images/artworks/tangerine-dream/1.jpg' }] },
  };
}

const steps = ['/images/artworks/little-jaeger/1.jpg', '/images/artworks/the-path-we-used-to-walk/1.jpg', '/images/artworks/mom/1.jpg'];

export default async function GiftCard({ params }: Props) {
  const lang = (await params).lang as Lang;
  const d = dict(lang);
  const g = d.gift;
  const crumbs = [{ name: d.menu.home, url: href(lang, '/') }, { name: d.footer.commissions, url: href(lang, '/pages/custom-oil-and-portrait-paintings-for-sale') }, { name: g.menu, url: href(lang, '/gift-card') }];
  const product = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: g.title,
    description: g.metaDesc,
    image: site.url + '/images/artworks/tangerine-dream/1.jpg',
    brand: { '@type': 'Brand', name: site.name },
    offers: { '@type': 'AggregateOffer', priceCurrency: 'EUR', lowPrice: giftAmounts[0], highPrice: giftAmounts[giftAmounts.length - 1], availability: 'https://schema.org/InStock', url: site.url + href(lang, '/gift-card') },
  };
  return (
    <div className="wrap section">
      <JsonLd data={[breadcrumbLd(crumbs), product]} />
      <nav className="breadcrumb" aria-label={d.product.breadcrumb}>
        {crumbs.map((c, i) => <span key={c.url}>{i > 0 && ' / '}{i < crumbs.length - 1 ? <Link href={c.url}>{c.name}</Link> : c.name}</span>)}
      </nav>
      <GiftCardForm />
      <h2 className="center" style={{ marginTop: 'var(--section-space)' }}>{g.stepsTitle}</h2>
      <div className="gv-steps">
        {g.steps.map(([t, text], i) => (
          <div key={t}><img src={steps[i]} alt="" loading="lazy" /><h3>{t}</h3><p className="muted">{text}</p></div>
        ))}
      </div>
    </div>
  );
}
