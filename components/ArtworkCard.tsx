'use client';
import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import type { Artwork } from '@/lib/content';
import { formatPriceIn } from '@/lib/i18n';
import { useLang } from './Lang';

type CardData = Pick<Artwork, 'handle' | 'title' | 'price' | 'status' | 'images'>;

// Zoals in het oude Shopify-thema: bij hover verschijnen pijltjes om door de foto's van een werk te bladeren.
export default function ArtworkCard({ a, priority = false, eager = false, sizes = '(max-width: 720px) 50vw, (max-width: 1100px) 33vw, 20vw' }: { a: CardData; priority?: boolean; eager?: boolean; sizes?: string }) {
  const { lang, t, href } = useLang();
  const [i, setI] = useState(0);
  const n = a.images.length;
  const img = a.images[i] ?? a.images[0];
  const step = (d: number) => (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setI((v) => (v + d + n) % n);
  };
  return (
    <Link href={href(`/products/${a.handle}`)} className="card">
      <div className="media">
        {a.status === 'sold' && <span className="badge">{t.common.soldOut}</span>}
        {img && <Image key={img.src} className="card-img" src={img.src} alt={img.alt} width={img.width} height={img.height} sizes={sizes} preload={priority && i === 0} fetchPriority={priority && i === 0 ? 'high' : undefined} loading={priority || eager ? 'eager' : undefined} />}
        {n > 1 && (
          <>
            <button type="button" className="card-arrow prev" aria-label={t.common.prevPhotoOf(a.title)} onClick={step(-1)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18l-6-6 6-6" /></svg>
            </button>
            <button type="button" className="card-arrow next" aria-label={t.common.nextPhotoOf(a.title)} onClick={step(1)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18l6-6-6-6" /></svg>
            </button>
          </>
        )}
      </div>
      <h3>{a.title}</h3>
      <div className="price">{a.status === 'sold' ? t.common.sold : formatPriceIn(lang, a.price)}</div>
    </Link>
  );
}
