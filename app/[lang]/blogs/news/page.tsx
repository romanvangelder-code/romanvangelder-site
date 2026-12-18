import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { getNews } from '@/lib/content';
import PageHero from '@/components/PageHero';
import { notFound } from 'next/navigation';

export const metadata: Metadata = {
  title: 'Art News – Exhibitions & Stories | Roman van Gelder',
  description: 'News from Dutch artist Roman van Gelder: exhibitions, art fairs, new paintings and the stories behind them.',
  alternates: { canonical: '/blogs/news' },
};

// Nieuws bestaat alleen in het Engels (www.romanvangelder.com/blogs/news).
export default async function News({ params }: { params: Promise<{ lang: string }> }) {
  if ((await params).lang !== 'en') notFound();
  const news = getNews();
  return (
    <>
      <PageHero title="Art News" />
      <div className="wrap section">
        <div className="grid grid-3">
          {news.map((n) => (
            <Link key={n.handle} href={`/blogs/news/${n.handle}`} className="card post">
              <div className="cover" style={{ aspectRatio: "4/3" }}>{n.data.image && <Image src={n.data.image} alt={n.data.imageAlt || n.title} fill sizes="(max-width: 720px) 50vw, 33vw" />}</div>
              <h3>{n.title}</h3>
              <div className="price">{new Date(n.data.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
