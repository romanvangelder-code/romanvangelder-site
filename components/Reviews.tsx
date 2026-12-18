import Link from 'next/link';
import Image from 'next/image';
import Carousel from './Carousel';
import { getArtwork } from '@/lib/content';
import reviews from '@/content/reviews.json';
import { dict, href, type Lang } from '@/lib/i18n';

export default function Reviews({ lang = 'en', title }: { lang?: Lang; title?: string }) {
  const t = dict(lang).common;
  title ??= t.reviewsTitle;
  return (
    <section className="wrap section">
      <div className="reviews-summary">
        <h2>{title}</h2>
        <div className="stars" aria-label={t.starsOutOf}>★★★★★</div>
        <div className="muted">{t.fromReviews(reviews.length)}</div>
      </div>
      <Carousel label={t.customerReviews} perView={3}>
        {reviews.map((r) => {
          const a = getArtwork(r.product, lang);
          return (
            <figure key={r.author} className="review" style={{ margin: 0 }}>
              <div className="stars" aria-label={t.stars(r.rating)}>{'★'.repeat(r.rating)}</div>
              <blockquote style={{ margin: 0 }}><p>{r.body}</p></blockquote>
              <figcaption className="who">{r.author}{a ? <> {t.about} <Link href={href(lang, `/products/${a.handle}`)}>{a.title}</Link></> : null}</figcaption>
              {a?.images[0] && <Link href={href(lang, `/products/${a.handle}`)}><Image src={a.images[0].src} alt={a.images[0].alt} width={128} height={128} /></Link>}
            </figure>
          );
        })}
      </Carousel>
    </section>
  );
}
