import Image from 'next/image';
import type { Hero } from '@/lib/content';

export default function PageHero({ title, subtitle, hero }: { title: string; subtitle?: string; hero: Hero }) {
  return (
    <section className="page-hero">
      <Image src={hero.src} alt={hero.alt} fill preload fetchPriority="high" sizes="100vw" />
      <div className="wrap">
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
    </section>
  );
}
