import Link from 'next/link';
import Image from 'next/image';
import Carousel from './Carousel';
import { getNews, excerpt } from '@/lib/content';

// Nieuwsberichten zijn alleen in het Engels; deze slider staat daarom alleen op Engelse pagina's.
export default function NewsSlider({ title = 'Art News', exclude }: { title?: string; exclude?: string }) {
  const news = getNews().filter((n) => n.handle !== exclude).slice(0, 6);
  const fmt = (d: string) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  return (
    <section className="wrap section">
      <div className="section-head">
        <h2>{title}</h2>
        <Link href="/blogs/news">View all</Link>
      </div>
      <Carousel label={title} perView={3}>
        {news.map((n) => (
          <Link key={n.handle} href={`/blogs/news/${n.handle}`} className="card post">
            <div className="cover" style={{ aspectRatio: '4/3' }}>{n.data.image && <Image src={n.data.image} alt={n.data.imageAlt || n.title} fill sizes="(max-width: 640px) 62vw, 33vw" />}</div>
            <h3>{n.title}</h3>
            <div className="meta">{fmt(n.data.date)} · Roman van Gelder</div>
            <p>{excerpt(n.data.summary || n.text, 150)}</p>
          </Link>
        ))}
      </Carousel>
    </section>
  );
}
