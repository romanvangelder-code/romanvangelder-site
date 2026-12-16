import Link from 'next/link';
import Image from 'next/image';
import Carousel from './Carousel';
import { getArtwork } from '@/lib/content';
import reviews from '@/content/reviews.json';

export default function Reviews({ title = 'Let our customers speak for us' }: { title?: string }) {
  return (
    <section className="wrap section">
      <div className="reviews-summary">
        <h2>{title}</h2>
        <div className="stars" aria-label="5 out of 5 stars">★★★★★</div>
        <div className="muted">from {reviews.length} reviews</div>
      </div>
      <Carousel label="Customer reviews" perView={3}>
        {reviews.map((r) => {
          const a = getArtwork(r.product);
          return (
            <figure key={r.author} className="review" style={{ margin: 0 }}>
              <div className="stars" aria-label={`${r.rating} stars`}>{'★'.repeat(r.rating)}</div>
              <blockquote style={{ margin: 0 }}><p>{r.body}</p></blockquote>
              <figcaption className="who">{r.author}{a ? <> about <Link href={`/products/${a.handle}`}>{a.title}</Link></> : null}</figcaption>
              {a?.images[0] && <Link href={`/products/${a.handle}`}><Image src={a.images[0].src} alt={a.images[0].alt} width={128} height={128} /></Link>}
            </figure>
          );
        })}
      </Carousel>
    </section>
  );
}
