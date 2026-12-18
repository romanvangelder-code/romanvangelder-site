import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { getNews, getHero } from '@/lib/content';
import PageHero from '@/components/PageHero';
import { notFound } from 'next/navigation';
import { dict, href, alternates, fmtDate, newsLangs, type Lang } from '@/lib/i18n';

type Props = { params: Promise<{ lang: string }> };

const meta: Partial<Record<Lang, { title: string; description: string }>> = {
  en: {
    title: 'Art News – Exhibitions & Stories | Roman van Gelder',
    description: 'News from Dutch artist Roman van Gelder: exhibitions, art fairs, new paintings and the stories behind them.',
  },
  nl: {
    title: 'Kunstnieuws – Exposities & verhalen | Roman van Gelder',
    description: 'Nieuws van kunstschilder Roman van Gelder: exposities, kunstbeurzen, nieuwe schilderijen en de verhalen erachter.',
  },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = (await params).lang as Lang;
  return { ...(meta[lang] || meta.en), alternates: alternates(lang, '/blogs/news', newsLangs) };
}

// Nieuws bestaat in de talen van newsLangs (lib/i18n); in andere talen geeft de pagina 'niet gevonden'.
export default async function News({ params }: Props) {
  const lang = (await params).lang as Lang;
  if (!newsLangs.includes(lang)) notFound();
  const news = getNews(lang);
  return (
    <>
      <PageHero title={dict(lang).common.newsTitle} hero={getHero('news', lang)} />
      <div className="wrap section">
        <div className="grid grid-3">
          {news.map((n) => (
            <Link key={n.handle} href={href(lang, `/blogs/news/${n.handle}`)} className="card post">
              <div className="cover" style={{ aspectRatio: "4/3" }}>{n.data.image && <Image src={n.data.image} alt={n.data.imageAlt || n.title} fill sizes="(max-width: 720px) 50vw, 33vw" />}</div>
              <h3>{n.title}</h3>
              <div className="price">{fmtDate(lang, n.data.date)}</div>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
