import Link from 'next/link';
import Carousel from './Carousel';
import ArtworkCard from './ArtworkCard';
import type { Artwork } from '@/lib/content';

export default function ArtworkSlider({ title, items, link }: { title: string; items: Artwork[]; link?: { href: string; label: string } }) {
  if (!items.length) return null;
  return (
    <section className="wrap section">
      <div className="section-head">
        <h2 style={{ fontSize: 'clamp(1.6rem, 2.6vw, 2.25rem)' }}>{title}</h2>
        {link && <Link href={link.href}>{link.label}</Link>}
      </div>
      <Carousel label={title} perView={4}>
        {items.map((a) => <ArtworkCard key={a.handle} a={a} sizes="(max-width: 640px) 62vw, (max-width: 900px) 44vw, 25vw" />)}
      </Carousel>
    </section>
  );
}
