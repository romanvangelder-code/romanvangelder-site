import Link from 'next/link';
import Image from 'next/image';
import Carousel from './Carousel';
import { getNews, excerpt } from '@/lib/content';
import { dict, href, fmtDate, type Lang } from '@/lib/i18n';

// Nieuwsberichten bestaan in de talen van newsLangs (lib/i18n); toon deze slider alleen in die talen.
export default function NewsSlider({ title, exclude, lang = 'en' }: { title?: string; exclude?: string; lang?: Lang }) {
  const t = dict(lang);
  const heading = title || t.common.newsTitle;
  const news = getNews(lang).filter((n) => n.handle !== exclude).slice(0, 6);
  if (!news.length) return null;
  return (
    <section className="wrap section">
      <div className="section-head">
        <h2>{heading}</h2>
        <Link href={href(lang, '/blogs/news')}>{t.common.viewAll}</Link>
      </div>
      <Carousel label={heading} perView={3}>
        {news.map((n) => (
          <Link key={n.handle} href={href(lang, `/blogs/news/${n.handle}`)} className="card post">
            <div className="cover" style={{ aspectRatio: '4/3' }}>{n.data.image && <Image src={n.data.image} alt={n.data.imageAlt || n.title} fill sizes="(max-width: 640px) 62vw, 33vw" />}</div>
            <h3>{n.title}</h3>
            <div className="meta">{fmtDate(lang, n.data.date)} · Roman van Gelder</div>
            <p>{excerpt(n.data.summary || n.text, 150)}</p>
          </Link>
        ))}
      </Carousel>
    </section>
  );
}
