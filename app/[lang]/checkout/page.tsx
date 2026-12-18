import type { Metadata } from 'next';
import CheckoutForm from './CheckoutForm';
import { dict, alternates, type Lang } from '@/lib/i18n';

type Props = { params: Promise<{ lang: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = (await params).lang as Lang;
  return { title: dict(lang).checkout.metaTitle, robots: { index: false }, alternates: alternates(lang, '/checkout') };
}
export default async function Checkout({ params }: Props) {
  const lang = (await params).lang as Lang;
  return (
    <div className="wrap section">
      <h1>{dict(lang).checkout.title}</h1>
      <CheckoutForm />
    </div>
  );
}
