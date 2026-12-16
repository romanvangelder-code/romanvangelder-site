'use client';
import Image from 'next/image';
import { useState } from 'react';

export default function Gallery({ images }: { images: { src: string; alt: string }[] }) {
  const [i, setI] = useState(0);
  if (!images.length) return null;
  return (
    <div>
      <div className="gallery-main">
        <Image src={images[i].src} alt={images[i].alt} width={1600} height={2000} sizes="(max-width: 860px) 100vw, 58vw" priority style={{ width: '100%', height: 'auto' }} />
      </div>
      {images.length > 1 && (
        <div className="thumbs">
          {images.map((im, n) => (
            <button key={im.src} onClick={() => setI(n)} aria-current={n === i} aria-label={`Show photo ${n + 1}`}>
              <Image src={im.src} alt="" width={160} height={160} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
