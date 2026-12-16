import type { Metadata } from 'next';
import { getArtworks } from '@/lib/content';
import ArtworkCard from '@/components/ArtworkCard';

export const metadata: Metadata = { title: 'Search | Roman van Gelder', robots: { index: false, follow: true } };

export default async function Search({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = '' } = await searchParams;
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  const results = terms.length
    ? getArtworks().filter((a) => {
        const hay = [a.title, a.text, a.medium, a.surface, a.size, a.type, ...a.tags, ...a.collections].join(' ').toLowerCase();
        return terms.every((t) => hay.includes(t));
      })
    : [];
  return (
    <div className="wrap section">
      <h1>Search</h1>
      <form className="form" action="/search" style={{ maxWidth: 560, marginBottom: 32 }}>
        <label>Search paintings<input name="q" defaultValue={q} placeholder="e.g. peony, seascape, dog, abstract" /></label>
      </form>
      {terms.length > 0 && <p className="muted">{results.length} result{results.length === 1 ? '' : 's'} for “{q}”</p>}
      <div className="grid grid-large">{results.map((a) => <ArtworkCard key={a.handle} a={a} />)}</div>
    </div>
  );
}
