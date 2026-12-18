import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { getNews, getArticle, excerpt } from '@/lib/content';
import JsonLd from '@/components/JsonLd';
import { articleLd, breadcrumbLd } from '@/lib/schema';
import NewsSlider from '@/components/NewsSlider';
import ArtworkSlider from '@/components/ArtworkSlider';
import { getArtworks } from '@/lib/content';

type Props = { params: Promise<{ lang: string; handle: string }> };
// Nieuws bestaat alleen in het Engels; in andere talen geeft de pagina 'niet gevonden'.
export function generateStaticParams() {
  return getNews().map((n) => ({ handle: n.handle }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params;
  const a = getArticle(handle);
  if (!a) return {};
  return {
    title: `${a.title} | Roman van Gelder`,
    description: a.data.summary || excerpt(a.text),
    alternates: { canonical: `/blogs/news/${handle}` },
    openGraph: { type: 'article', publishedTime: a.data.date, images: a.data.image ? [a.data.image] : undefined },
  };
}

export default async function Article({ params }: Props) {
  const { handle, lang } = await params;
  const a = getArticle(handle);
  if (!a || lang !== 'en') notFound();
  return (
    <>
    <article className="narrow section">
      <JsonLd data={[articleLd({ title: a.title, handle, date: a.data.date, image: a.data.image, summary: a.data.summary }), breadcrumbLd([{ name: 'Home', url: '/' }, { name: 'Art News', url: '/blogs/news' }, { name: a.title, url: `/blogs/news/${handle}` }])]} />
      <p className="breadcrumb"><Link href="/blogs/news">Art News</Link> · {new Date(a.data.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
      <h1>{a.title}</h1>
      {a.data.image && <Image src={a.data.image} alt={a.data.imageAlt || a.title} width={1600} height={1200} style={{ width: '100%', height: 'auto', borderRadius: 4, margin: '24px 0' }} priority />}
      <div className="prose" dangerouslySetInnerHTML={{ __html: a.html }} />
    </article>
      <NewsSlider title="More art news" exclude={handle} />
      <ArtworkSlider title="Available paintings" items={getArtworks().filter((w) => w.status === 'available').slice(0, 12)} link={{ href: '/collections/all', label: 'View all' }} />
    </>
  );
}
