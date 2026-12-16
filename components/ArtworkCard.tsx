import Link from 'next/link';
import Image from 'next/image';
import type { Artwork } from '@/lib/content';
import { formatPrice } from '@/lib/site';

export default function ArtworkCard({ a, priority = false }: { a: Artwork; priority?: boolean }) {
  const img = a.images[0];
  return (
    <Link href={`/products/${a.handle}`} className="card">
      <div className="media">
        {a.status === 'sold' && <span className="badge">Sold</span>}
        {img && (
          <Image src={img.src} alt={img.alt} fill sizes="(max-width: 720px) 50vw, 25vw" priority={priority} />
        )}
      </div>
      <h3>{a.title}</h3>
      <div className="price">{a.status === 'sold' ? 'Sold' : formatPrice(a.price)}{a.size ? ` · ${a.size}` : ''}</div>
    </Link>
  );
}
