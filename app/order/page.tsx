import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { mollie, type OrderMeta } from '@/lib/mollie';
import ClearCart from './ClearCart';
import Track from '@/components/Track';
import { getArtwork } from '@/lib/content';

export const metadata: Metadata = { title: 'Your order | Roman van Gelder Fine Art', robots: { index: false } };

export default async function Order() {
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
      {paid ? (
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
          <h1>Thank you{meta ? `, ${meta.name.split(' ')[0]}` : ''}!</h1>
          <p>Your payment has been received{meta ? ` (order ${meta.ref})` : ''}. You will receive a confirmation email shortly.</p>
          <p>{meta?.pickup ? 'I will contact you to arrange a time to pick up your painting.' : 'I will pack your painting with care and send you track and trace as soon as it ships.'}</p>
          <Link className="btn" href="/">Back to the homepage</Link>
        </>
      ) : pending ? (
        <>
          <h1>Your payment is being processed</h1>
          <p>This can take a moment. You will receive an email as soon as it is confirmed.</p>
        </>
      ) : (
        <>
          <h1>Payment not completed</h1>
          <p>Your payment was cancelled or has failed. Your cart is still saved.</p>
          <Link className="btn" href="/checkout">Try again</Link>
        </>
      )}
    </div>
  );
}
