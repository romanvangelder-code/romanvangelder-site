import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getPolicies, getPolicy } from '@/lib/content';

type Props = { params: Promise<{ handle: string }> };
export function generateStaticParams() {
  return getPolicies().map((p) => ({ handle: p.handle }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params;
  const p = getPolicy(handle);
  return p ? { title: `${p.title} | Roman van Gelder Fine Art`, alternates: { canonical: `/policies/${handle}` } } : {};
}

export default async function Policy({ params }: Props) {
  const { handle } = await params;
  const p = getPolicy(handle);
  if (!p) notFound();
  return (
    <div className="narrow section">
      <h1>{p.title}</h1>
      <div className="prose" dangerouslySetInnerHTML={{ __html: p.html }} />
    </div>
  );
}
