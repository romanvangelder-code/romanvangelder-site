import Link from 'next/link';
import Image from 'next/image';
import type { Artwork } from '@/lib/content';
import { formatPrice } from '@/lib/site';

type CardData = Pick<Artwork, 'handle' | 'title' | 'price' | 'status' | 'images'>;

export default function ArtworkCard({ a, priority = false, sizes = '(max-width: 720px) 50vw, (max-width: 1100px) 33vw, 20vw' }: { a: CardData; priority?: boolean; sizes?: string }) {
  const img = a.images[0];
  return (
    <Link href={`/products/${a.handle}`} className="card">
      <div className="media">
        {a.status === 'sold' && <span className="badge">Sold out</span>}
        {img && <Image src={img.src} alt={img.alt} width={img.width} height={img.height} sizes={sizes} priority={priority} />}
      </div>
      <h3>{a.title}</h3>
      <div className="price">{a.status === 'sold' ? 'Sold' : formatPrice(a.price)}</div>
    </Link>
  );
}
