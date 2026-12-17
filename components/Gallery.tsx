'use client';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import type { Img } from '@/lib/content';
import { useLang } from './Lang';

// Desktop: alle foto's groot in twee kolommen. Mobiel: veegbare slider. Klik op een foto voor volledig scherm.
export default function Gallery({ images }: { images: Img[] }) {
  const { t } = useLang();
  const [zoom, setZoom] = useState<number | null>(null);
  const [active, setActive] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (zoom === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoom(null);
      if (e.key === 'ArrowRight') setZoom((z) => (z === null ? z : (z + 1) % images.length));
      if (e.key === 'ArrowLeft') setZoom((z) => (z === null ? z : (z - 1 + images.length) % images.length));
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [zoom, images.length]);
  if (!images.length) return null;
  const onScroll = () => {
    const t = track.current;
    if (t) setActive(Math.round(t.scrollLeft / t.clientWidth));
  };
  return (
    <>
      <div className="pgallery" ref={track} onScroll={onScroll}>
        {images.map((im, n) => (
          <button key={im.src} className="pgallery-item" onClick={() => setZoom(n)} aria-label={t.product.enlarge(n + 1)}>
            <Image src={im.src} alt={im.alt} width={im.width} height={im.height} sizes="(max-width: 860px) 100vw, 33vw" preload={n === 0} fetchPriority={n === 0 ? 'high' : undefined} loading={n < 2 ? 'eager' : undefined} />
          </button>
        ))}
      </div>
      {images.length > 1 && (
        <div className="dots" aria-hidden="true">
          {images.map((im, n) => <span key={im.src} className={n === active ? 'on' : ''} />)}
        </div>
      )}
      {zoom !== null && (
        <div className="lightbox" role="dialog" aria-label={t.product.photo} onClick={() => setZoom(null)}>
          <Image src={images[zoom].src} alt={images[zoom].alt} width={images[zoom].width} height={images[zoom].height} sizes="100vw" quality={85} />
          <button className="lb-close" aria-label={t.common.close}>✕</button>
          {images.length > 1 && (
            <>
              <button className="lb-nav prev" aria-label={t.product.prevPhoto} onClick={(e) => { e.stopPropagation(); setZoom((zoom - 1 + images.length) % images.length); }}>‹</button>
              <button className="lb-nav next" aria-label={t.product.nextPhoto} onClick={(e) => { e.stopPropagation(); setZoom((zoom + 1) % images.length); }}>›</button>
            </>
          )}
        </div>
      )}
    </>
  );
}
