import { NextResponse } from 'next/server';
import { mollie, type OrderMeta } from '@/lib/mollie';
import { getArtwork } from '@/lib/content';
import { markSold } from '@/lib/github';
import { sendMail, ownerEmail } from '@/lib/mail';
import { formatPrice, site } from '@/lib/site';

// Mollie roept deze URL aan als de status van een betaling verandert.
export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  const id = form?.get('id');
  if (typeof id !== 'string' || !id.startsWith('tr_')) return new NextResponse('ok');
  const client = mollie();
  const payment = await client.payments.get(id);
  const meta = payment.metadata as OrderMeta;
  if (payment.status !== 'paid' || !meta || meta.notified) return new NextResponse('ok');

  await markSold(meta.items, meta.ref);
  const works = meta.items.map((h) => getArtwork(h));
  const list = works.map((w, i) => `- ${w?.title ?? meta.items[i]}${w ? ` (${w.size}) ${formatPrice(w.price)}` : ''}`).join('\n');
  const delivery = meta.pickup ? 'Ophalen in Oud-Beijerland' : `${meta.address}\n${meta.postalCode} ${meta.city}\n${meta.country}`;

  await sendMail({
    to: ownerEmail(),
    replyTo: meta.email,
    subject: `Nieuwe bestelling ${meta.ref}: ${payment.amount.value} euro betaald`,
    text: `Er is een schilderij verkocht!\n\nBestelling: ${meta.ref}\nMollie: ${payment.id}\nBedrag: €${payment.amount.value} (verzending ${formatPrice(meta.shipping)})\n\n${list}\n\nKlant: ${meta.name}\nE-mail: ${meta.email}\nTelefoon: ${meta.phone || '-'}\n\nLevering:\n${delivery}\n\nDe werken worden automatisch op "verkocht" gezet op de website.`,
  });
  await sendMail({
    to: meta.email,
    replyTo: ownerEmail(),
    subject: `Thank you for your order ${meta.ref} – ${site.name}`,
    text: `Dear ${meta.name},\n\nThank you so much for buying my art! Your payment of €${payment.amount.value} has been received.\n\n${list}\nShipping: ${formatPrice(meta.shipping)}\n\n${meta.pickup ? 'I will contact you to arrange a time to pick up your painting in Oud-Beijerland.' : `I will carefully pack your painting and send it to:\n${delivery}\nYou will receive an email with track and trace once it has shipped.`}\n\n2% of your purchase goes to Alzheimer Nederland. Thank you for helping.\n\nWarm regards,\nRoman van Gelder\n${site.url}`,
  });
  await client.payments.update(payment.id, { metadata: { ...meta, notified: true } } as any).catch((e) => console.error('metadata update failed', e));
  return new NextResponse('ok');
}
