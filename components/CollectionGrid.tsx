'use client';
import { useMemo, useState } from 'react';
import ArtworkCard from './ArtworkCard';
import type { Artwork } from '@/lib/content';

type Item = Pick<Artwork, 'handle' | 'title' | 'price' | 'status' | 'images' | 'added' | 'featured'>;
const sorts = {
  featured: 'Featured',
  newest: 'Newest',
  'price-asc': 'Price, low to high',
  'price-desc': 'Price, high to low',
  az: 'Alphabetically, A-Z',
} as const;

export default function CollectionGrid({ items }: { items: Item[] }) {
  const [avail, setAvail] = useState<'all' | 'available' | 'sold'>('all');
  const [sort, setSort] = useState<keyof typeof sorts>('featured');
  const [cols, setCols] = useState<'large' | 'small'>('large');
  const list = useMemo(() => {
    const l = items.filter((i) => avail === 'all' || i.status === avail);
    const s = [...l];
    if (sort === 'newest') s.sort((a, b) => (b.added || '').localeCompare(a.added || ''));
    if (sort === 'price-asc') s.sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') s.sort((a, b) => b.price - a.price);
    if (sort === 'az') s.sort((a, b) => a.title.localeCompare(b.title));
    return s;
  }, [items, avail, sort]);
  const available = items.filter((i) => i.status === 'available').length;
  return (
    <>
      <div className="toolbar">
        <div className="toolbar-group">
          <label>
            <span className="sr">Availability</span>
            <select value={avail} onChange={(e) => setAvail(e.target.value as typeof avail)}>
              <option value="all">All paintings</option>
              <option value="available">Available ({available})</option>
              <option value="sold">Sold ({items.length - available})</option>
            </select>
          </label>
        </div>
        <div className="toolbar-group">
          <span className="muted">{list.length} items</span>
          <label>
            <span className="sr">Sort</span>
            <select value={sort} onChange={(e) => setSort(e.target.value as keyof typeof sorts)}>
              {Object.entries(sorts).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </label>
          <div className="view-toggle" role="group" aria-label="Grid size">
            <button aria-pressed={cols === 'large'} onClick={() => setCols('large')} aria-label="Large images">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><rect x="1" y="1" width="6" height="6" rx="1" /><rect x="9" y="1" width="6" height="6" rx="1" /><rect x="1" y="9" width="6" height="6" rx="1" /><rect x="9" y="9" width="6" height="6" rx="1" /></svg>
            </button>
            <button aria-pressed={cols === 'small'} onClick={() => setCols('small')} aria-label="Small images">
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
