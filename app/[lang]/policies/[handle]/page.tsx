import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getPolicies, getPolicy } from '@/lib/content';
import { dict, alternates, locales, type Lang } from '@/lib/i18n';

type Props = { params: Promise<{ lang: string; handle: string }> };
// Niet-vertaalde voorwaarden geven in andere talen 'niet gevonden'; de links gaan daar naar de Engelse versie.
export function generateStaticParams() {
  return getPolicies().map((p) => ({ handle: p.handle }));
}
const langsFor = (handle: string) => locales.filter((l) => getPolicy(handle, l));
export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle, lang: l } = await params;
  const lang = l as Lang;
  const p = getPolicy(handle, lang);
  return p ? { title: dict(lang).policy.titleSuffix(p.title), alternates: alternates(lang, `/policies/${handle}`, langsFor(handle)) } : {};
}

export default async function Policy({ params }: Props) {
  const { handle, lang } = await params;
  const p = getPolicy(handle, lang as Lang);
  if (!p) notFound();
  return (
    <div className="narrow section">
      <h1>{p.title}</h1>
      <div className="prose" dangerouslySetInnerHTML={{ __html: p.html }} />
    </div>
  );
}
