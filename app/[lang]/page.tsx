import Link from 'next/link';
import Image from 'next/image';
import { getArtworks } from '@/lib/content';
import ArtworkCard from '@/components/ArtworkCard';
import Carousel from '@/components/Carousel';
import Reviews from '@/components/Reviews';
import NewsSlider from '@/components/NewsSlider';
import CollectionsSlider from '@/components/CollectionsSlider';
import type { Metadata } from 'next';
import { dict, href, alternates, newsLangs, type Lang } from '@/lib/i18n';

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = (await params).lang as Lang;
  return { alternates: alternates(lang, '/') };
}

export default async function Home({ params }: Props) {
  const lang = (await params).lang as Lang;
  const t = dict(lang);
  const h = t.home;
  const u = (p: string) => href(lang, p);
  const featured = getArtworks(lang)
    .filter((a) => a.featured)
    .sort((a, b) => (a.status === b.status ? (b.added || '').localeCompare(a.added || '') : a.status === 'available' ? -1 : 1));
  return (
    <>
      <section className="hero">
        <Image className="bg" src="/images/site/hero.jpg" alt={h.heroAlt} fill preload fetchPriority="high" sizes="100vw" />
        <div className="wrap">
          <h1>{h.h1}</h1>
          <p>{h.sub}</p>
          <Link className="btn" href={u('/collections/all')}>{t.common.viewPaintings}</Link>
        </div>
      </section>

      <section className="wrap welcome">
        <img src="/images/site/logo.png" alt="" loading="lazy" />
        <h2>{h.welcome}</h2>
        <hr />
      </section>

      <section className="wrap" style={{ paddingBottom: 'var(--section-space)' }}>
        <Carousel label={h.featured} perView={4}>
          {featured.map((a, i) => <ArtworkCard key={a.handle} a={a} eager={i < 4} sizes="(max-width: 640px) 62vw, (max-width: 900px) 44vw, 25vw" />)}
        </Carousel>
        <p className="center" style={{ marginTop: 'var(--title-space)' }}><Link className="btn" href={u('/collections/all')}>{t.common.viewAllPaintings}</Link></p>
      </section>

      <section className="band split">
        <div className="text">
          <h3>{h.memoriesTitle}</h3>
          <p>{h.memoriesText}</p>
          <Link className="btn" href={u('/pages/about-me')}>{h.story}</Link>
          <img className="sig" src="/images/site/logo.png" alt={h.signatureAlt} loading="lazy" />
        </div>
        <Link href={u('/pages/about-me')} className="photo">
          <Image src="/images/site/roman-knokke.jpg" alt={h.romanAlt} fill sizes="(max-width: 800px) 100vw, 50vw" style={{ objectPosition: '60% 40%' }} />
        </Link>
      </section>

      <CollectionsSlider lang={lang} />

      <section className="band photo-band section center">
        <Image className="bg" src="/images/site/page-hero.jpg" alt="" fill sizes="100vw" />
        <div className="wrap">
          <img src="/images/site/alzheimer.svg" alt="Alzheimer Nederland" loading="lazy" style={{ width: 90, margin: '0 auto 16px' }} />
          <p style={{ margin: 0 }}><strong>{h.charityBefore}<a href="https://www.alzheimer-nederland.nl/">{h.charityLink}</a>{h.charityAfter}</strong></p>
        </div>
      </section>

      <section className="wrap section">
        <h2 className="center">{h.valuesTitle}</h2>
        <div className="values">
          {h.values.map((v, i) => (
            <div key={v.title}>
              <img className="ico" src={`/images/site/${['icon-friendly', 'icon-quality', 'icon-valuable'][i]}.png`} alt="" loading="lazy" />
              <h3>{v.title}</h3>
              <p>{v.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="band photo-band center" style={{ paddingBlock: 28 }}>
        <Image className="bg" src="/images/site/page-hero.jpg" alt="" fill sizes="100vw" />
        <Link className="btn" href={u('/pages/custom-oil-and-portrait-paintings-for-sale')}>{h.commissionCta}</Link>
      </section>

      <Reviews lang={lang} />
      {newsLangs.includes(lang) && <NewsSlider lang={lang} />}
    </>
  );
}
