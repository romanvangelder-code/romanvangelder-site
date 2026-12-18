import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { getNews, getArticle, excerpt, getArtworks } from '@/lib/content';
import JsonLd from '@/components/JsonLd';
import { articleLd, breadcrumbLd } from '@/lib/schema';
import NewsSlider from '@/components/NewsSlider';
import ArtworkSlider from '@/components/ArtworkSlider';
import { dict, href, alternates, fmtDate, newsLangs, type Lang } from '@/lib/i18n';

type Props = { params: Promise<{ lang: string; handle: string }> };

// Nieuws bestaat in de talen van newsLangs (lib/i18n), en in een andere taal dan Engels alleen als er een vertaling is.
export function generateStaticParams() {
  return getNews().map((n) => ({ handle: n.handle }));
}
export const dynamicParams = false;

const langsFor = (handle: string) => newsLangs.filter((l) => getArticle(handle, l));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle, lang: l } = await params;
  const lang = l as Lang;
  const a = getArticle(handle, lang);
  if (!a) return {};
  const path = `/blogs/news/${handle}`;
  return {
    title: `${a.title} | Roman van Gelder`,
    description: a.data.summary || excerpt(a.text),
    alternates: alternates(lang, path, langsFor(handle)),
    openGraph: { type: 'article', publishedTime: a.data.date, images: a.data.image ? [a.data.image] : undefined },
  };
}

export default async function Article({ params }: Props) {
  const { handle, lang: l } = await params;
  const lang = l as Lang;
  if (!newsLangs.includes(lang)) notFound();
  const a = getArticle(handle, lang);
  if (!a) notFound();
  const t = dict(lang);
  const path = `/blogs/news/${handle}`;
  return (
    <>
    <article className="narrow section" lang={lang}>
      <JsonLd data={[articleLd({ title: a.title, handle, date: a.data.date, image: a.data.image, summary: a.data.summary, lang }), breadcrumbLd([{ name: 'Home', url: href(lang, '/') }, { name: t.common.newsTitle, url: href(lang, '/blogs/news') }, { name: a.title, url: href(lang, path) }])]} />
      <p className="breadcrumb"><Link href={href(lang, '/blogs/news')}>{t.common.newsTitle}</Link> · {fmtDate(lang, a.data.date)}</p>
      <h1>{a.title}</h1>
      {a.data.image && <Image src={a.data.image} alt={a.data.imageAlt || a.title} width={1600} height={1200} style={{ width: '100%', height: 'auto', borderRadius: 4, margin: '24px 0' }} priority />}
      <div className="prose" dangerouslySetInnerHTML={{ __html: a.html }} />
    </article>
      <NewsSlider title={t.common.moreNews} exclude={handle} lang={lang} />
      <ArtworkSlider title={t.common.availablePaintings} items={getArtworks(lang).filter((w) => w.status === 'available').slice(0, 12)} link={{ href: href(lang, '/collections/all'), label: t.common.viewAll }} />
    </>
  );
}
