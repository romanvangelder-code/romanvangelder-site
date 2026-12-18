import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { mollie, type OrderMeta } from '@/lib/mollie';
import ClearCart from './ClearCart';
import Track from '@/components/Track';
import { getArtwork } from '@/lib/content';
import { isGift } from '@/lib/giftcard';
import { dict, href, type Lang } from '@/lib/i18n';

type Props = { params: Promise<{ lang: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = (await params).lang as Lang;
  return { title: dict(lang).order.metaTitle, robots: { index: false }, alternates: { canonical: href(lang, '/order') } };
}

export default async function Order({ params }: Props) {
  const lang = (await params).lang as Lang;
  const t = dict(lang).order;
  const id = (await cookies()).get('rvg_payment')?.value;
  let status = 'unknown';
  let meta: OrderMeta | null = null;
  if (id) {
    try {
      const p = await mollie().payments.get(id);
      status = p.status;
      meta = p.metadata as OrderMeta;
    } catch {}
  }
  const paid = status === 'paid' || status === 'authorized';
  const pending = status === 'open' || status === 'pending';
  return (
    <div className="narrow section center">
      {paid && isGift(meta) ? (
        <>
          <Track event="purchase" once={meta.ref} items={[{ item_id: 'gift-card', item_name: 'Gift card', price: meta.amount, quantity: 1 }]} extra={{ transaction_id: meta.ref, shipping: meta.delivery === 'post' ? 5.45 : 0 }} />
          <h1>{dict(lang).gift.orderThanks}</h1>
          <p>{meta.delivery === 'post' ? dict(lang).gift.orderPost : dict(lang).gift.orderDigital}</p>
          <p>{dict(lang).gift.orderCode}: <strong>{meta.code}</strong></p>
          <Link className="btn" href={href(lang, '/')}>{t.back}</Link>
        </>
      ) : paid ? (
        <>
          <ClearCart />
          {meta && (
            <Track
              event="purchase"
              once={meta.ref}
              items={meta.items.map((h) => { const a = getArtwork(h); return { item_id: h, item_name: a?.title || h, price: a?.price || 0, quantity: 1 }; })}
              extra={{ transaction_id: meta.ref, shipping: meta.shipping }}
            />
          )}
          <h1>{t.thanks(meta ? meta.name.split(' ')[0] : '')}</h1>
          <p>{t.received(meta?.ref || '')}</p>
          <p>{meta?.pickup ? t.pickup : t.ship}</p>
          <Link className="btn" href={href(lang, '/')}>{t.back}</Link>
        </>
      ) : pending ? (
        <>
          <h1>{t.pendingTitle}</h1>
          <p>{t.pendingText}</p>
        </>
      ) : (
        <>
          <h1>{t.failedTitle}</h1>
          <p>{t.failedText}</p>
          <Link className="btn" href={href(lang, isGift(meta) ? '/gift-card' : '/checkout')}>{t.retry}</Link>
        </>
      )}
    </div>
  );
}
