'use client';
import { useMemo, useState } from 'react';
import ArtworkCard from './ArtworkCard';
import type { Artwork } from '@/lib/content';
import { useLang } from './Lang';

type Item = Pick<Artwork, 'handle' | 'title' | 'price' | 'status' | 'images' | 'added' | 'featured'>;
type SortKey = 'featured' | 'newest' | 'price-asc' | 'price-desc' | 'az';

export default function CollectionGrid({ items }: { items: Item[] }) {
  const { lang, t } = useLang();
  const sorts = t.collection.sorts;
  const [avail, setAvail] = useState<'all' | 'available' | 'sold'>('all');
  const [sort, setSort] = useState<SortKey>('featured');
  const [cols, setCols] = useState<'large' | 'small'>('large');
  const list = useMemo(() => {
    const l = items.filter((i) => avail === 'all' || i.status === avail);
    const s = [...l];
    if (sort === 'newest') s.sort((a, b) => (b.added || '').localeCompare(a.added || ''));
    if (sort === 'price-asc') s.sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') s.sort((a, b) => b.price - a.price);
    if (sort === 'az') s.sort((a, b) => a.title.localeCompare(b.title, lang));
    return s;
  }, [items, avail, sort, lang]);
  const available = items.filter((i) => i.status === 'available').length;
  return (
    <>
      <div className="toolbar">
        <div className="toolbar-group">
          <label>
            <span className="sr">{t.collection.availability}</span>
            <select value={avail} onChange={(e) => setAvail(e.target.value as typeof avail)}>
              <option value="all">{t.collection.allPaintings}</option>
              <option value="available">{t.collection.available(available)}</option>
              <option value="sold">{t.collection.soldN(items.length - available)}</option>
            </select>
          </label>
        </div>
        <div className="toolbar-group">
          <span className="muted">{t.collection.items(list.length)}</span>
          <label>
            <span className="sr">{t.collection.sort}</span>
            <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
              {Object.entries(sorts).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </label>
          <div className="view-toggle" role="group" aria-label={t.collection.gridSize}>
            <button aria-pressed={cols === 'large'} onClick={() => setCols('large')} aria-label={t.collection.large}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><rect x="1" y="1" width="6" height="6" rx="1" /><rect x="9" y="1" width="6" height="6" rx="1" /><rect x="1" y="9" width="6" height="6" rx="1" /><rect x="9" y="9" width="6" height="6" rx="1" /></svg>
            </button>
            <button aria-pressed={cols === 'small'} onClick={() => setCols('small')} aria-label={t.collection.small}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">{[1, 6, 11].flatMap((x) => [1, 6, 11].map((y) => <rect key={`${x}${y}`} x={x} y={y} width="4" height="4" rx=".8" />))}</svg>
            </button>
          </div>
        </div>
      </div>
      <div className={`grid ${cols === 'small' ? 'grid-small' : 'grid-large'}`}>
        {list.map((a, i) => <ArtworkCard key={a.handle} a={a} priority={i === 0} eager={i > 0 && i < 6} />)}
      </div>
    </>
  );
}
