'use client';
import Link from 'next/link';
import { useLang } from '@/components/Lang';

export default function NotFound() {
  const { t, href } = useLang();
  return (
    <div className="narrow section center">
      <h1>{t.notFound.title}</h1>
      <p>{t.notFound.text}</p>
      <Link className="btn" href={href('/collections/all')}>{t.common.viewPaintings}</Link>
    </div>
  );
}
