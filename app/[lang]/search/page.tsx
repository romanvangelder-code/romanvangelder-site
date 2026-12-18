import type { Metadata } from 'next';
import { getArtworks } from '@/lib/content';
import ArtworkCard from '@/components/ArtworkCard';
import { dict, href, alternates, type Lang } from '@/lib/i18n';

type Props = { params: Promise<{ lang: string }>; searchParams: Promise<{ q?: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = (await params).lang as Lang;
  return { title: dict(lang).search.metaTitle, robots: { index: false, follow: true }, alternates: alternates(lang, '/search') };
}

export default async function Search({ params, searchParams }: Props) {
  const lang = (await params).lang as Lang;
  const t = dict(lang).search;
  const { q = '' } = await searchParams;
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  const results = terms.length
    ? getArtworks(lang).filter((a) => {
        const hay = [a.title, a.text, ...(lang === 'en' ? [] : [getArtworks('en').find((e) => e.handle === a.handle)?.text || '']), a.medium, a.surface, a.size, a.type, ...a.tags, ...a.collections].join(' ').toLowerCase();
        return terms.every((t) => hay.includes(t));
      })
    : [];
  return (
    <div className="wrap section">
      <h1>{t.title}</h1>
      <form className="form" action={href(lang, '/search')} style={{ maxWidth: 560, marginBottom: 32 }}>
        <label>{t.label}<input name="q" defaultValue={q} placeholder={t.placeholder} /></label>
      </form>
      {terms.length > 0 && <p className="muted">{t.results(results.length, q)}</p>}
      <div className="grid grid-large">{results.map((a) => <ArtworkCard key={a.handle} a={a} />)}</div>
    </div>
  );
}
