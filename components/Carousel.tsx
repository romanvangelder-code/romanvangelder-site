'use client';
import { useEffect, useRef, useState } from 'react';

// Horizontale slider met pijltjes (desktop) en vegen (mobiel).
export default function Carousel({ children, label, perView = 4 }: { children: React.ReactNode; label: string; perView?: number }) {
  const track = useRef<HTMLDivElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const update = () => {
    const t = track.current;
    if (!t) return;
    setAtStart(t.scrollLeft < 8);
    setAtEnd(t.scrollLeft + t.clientWidth >= t.scrollWidth - 8);
  };
  useEffect(() => {
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  const go = (dir: 1 | -1) => {
    const t = track.current;
    if (t) t.scrollBy({ left: dir * t.clientWidth * 0.9, behavior: 'smooth' });
  };
  return (
    <div className="carousel" aria-roledescription="carousel" aria-label={label} style={{ ['--per' as string]: perView }}>
      <div className="carousel-track" ref={track} onScroll={update}>
        {children}
      </div>
      <button className="carousel-btn prev" onClick={() => go(-1)} disabled={atStart} aria-label="Previous">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="m15 18-6-6 6-6" /></svg>
      </button>
      <button className="carousel-btn next" onClick={() => go(1)} disabled={atEnd} aria-label="Next">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="m9 18 6-6-6-6" /></svg>
      </button>
    </div>
  );
}
