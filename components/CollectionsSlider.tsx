import Link from 'next/link';
import Image from 'next/image';
import Carousel from './Carousel';
import { getCollections, artworksIn } from '@/lib/content';
import { dict, href, type Lang } from '@/lib/i18n';

export default function CollectionsSlider({ lang = 'en', title, exclude, headingLevel = 'h2' }: { lang?: Lang; title?: string; exclude?: string; headingLevel?: 'h1' | 'h2' }) {
  const t = dict(lang);
  title ??= t.common.exploreCollections;
  const H = headingLevel;
  return (
    <section className="wrap section">
      <H className="center" style={headingLevel === 'h2' ? undefined : { fontSize: 'clamp(1.9rem, 3.6vw, 3rem)' }}>{title}</H>
      <Carousel label={t.common.collectionsLabel} perView={3}>
        {getCollections(lang).filter((c) => c.handle !== exclude).map((c) => (
          <Link key={c.handle} href={href(lang, `/collections/${c.handle}`)} className="card center-text">
            <div className="cover">{c.image && <Image src={c.image} alt={c.title} fill sizes="(max-width: 640px) 62vw, 33vw" />}</div>
            <h3>{c.title} <span className="muted">({artworksIn(c.handle, lang).length})</span></h3>
          </Link>
        ))}
      </Carousel>
    </section>
  );
}
