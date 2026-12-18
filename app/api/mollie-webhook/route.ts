import { NextResponse } from 'next/server';
import { mollie, type OrderMeta } from '@/lib/mollie';
import { getArtwork } from '@/lib/content';
import { markSold } from '@/lib/github';
import { sendMail, ownerEmail } from '@/lib/mail';
import { formatPrice, site } from '@/lib/site';
import { formatPriceIn, type Lang } from '@/lib/i18n';

// Bevestigingsmail voor de koper, in de taal waarin besteld is.
type Mail = (meta: OrderMeta, amount: string, list: string, shipping: string, delivery: string) => { subject: string; text: string };
const buyerMail: Record<Lang, Mail> = {
  en: (m, amount, list, shipping, delivery) => ({
    subject: `Thank you for your order ${m.ref} – ${site.name}`,
    text: `Dear ${m.name},\n\nThank you so much for buying my art! Your payment of €${amount} has been received.\n\n${list}\nShipping: ${shipping}\n\n${m.pickup ? 'I will contact you to arrange a time to pick up your painting in Oud-Beijerland.' : `I will carefully pack your painting and send it to:\n${delivery}\nYou will receive an email with track and trace once it has shipped.`}\n\n2% of your purchase goes to Alzheimer Nederland. Thank you for helping.\n\nWarm regards,`,
  }),
  nl: (m, amount, list, shipping, delivery) => ({
    subject: `Dank je wel voor je bestelling ${m.ref} – ${site.name}`,
    text: `Beste ${m.name},\n\nHartelijk dank voor het kopen van mijn kunst! Je betaling van € ${amount.replace('.', ',')} is ontvangen.\n\n${list}\nVerzending: ${shipping}\n\n${m.pickup ? 'Ik neem contact met je op om een moment af te spreken waarop je het schilderij in Oud-Beijerland kunt ophalen.' : `Ik verpak je schilderij met zorg en stuur het naar:\n${delivery}\nZodra het verzonden is, krijg je een e-mail met de track-and-trace.`}\n\n2% van je aankoop gaat naar Alzheimer Nederland. Dank je wel voor je steun.\n\nHartelijke groet,`,
  }),
  de: (m, amount, list, shipping, delivery) => ({
    subject: `Vielen Dank für Ihre Bestellung ${m.ref} – ${site.name}`,
    text: `Liebe/r ${m.name},\n\nherzlichen Dank, dass Sie sich für meine Kunst entschieden haben! Ihre Zahlung über ${amount.replace('.', ',')} € ist eingegangen.\n\n${list}\nVersand: ${shipping}\n\n${m.pickup ? 'Ich melde mich bei Ihnen, um einen Termin zur Abholung Ihres Gemäldes in Oud-Beijerland zu vereinbaren.' : `Ich verpacke Ihr Gemälde sorgfältig und schicke es an:\n${delivery}\nSobald es versendet ist, erhalten Sie eine E-Mail mit der Sendungsverfolgung.`}\n\n2 % Ihres Kaufs gehen an Alzheimer Nederland. Vielen Dank für Ihre Unterstützung.\n\nHerzliche Grüße`,
  }),
  fr: (m, amount, list, shipping, delivery) => ({
    subject: `Merci pour votre commande ${m.ref} – ${site.name}`,
    text: `Bonjour ${m.name},\n\nMerci beaucoup d’avoir choisi mon art ! Votre paiement de ${amount.replace('.', ',')} € a bien été reçu.\n\n${list}\nLivraison : ${shipping}\n\n${m.pickup ? 'Je vous contacterai pour convenir d’un moment pour venir chercher votre tableau à Oud-Beijerland.' : `J’emballe votre tableau avec soin et l’envoie à :\n${delivery}\nVous recevrez un e-mail avec le numéro de suivi dès son expédition.`}\n\n2 % de votre achat sont reversés à Alzheimer Nederland. Merci pour votre soutien.\n\nBien cordialement,`,
  }),
};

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
    text: `Er is een schilderij verkocht!\n\nBestelling: ${meta.ref}\nMollie: ${payment.id}\nBedrag: €${payment.amount.value} (verzending ${formatPrice(meta.shipping)})\n\n${list}\n\nKlant: ${meta.name}\nE-mail: ${meta.email}\nTelefoon: ${meta.phone || '-'}\nTaal van de website: ${meta.lang || 'en'}\n\nLevering:\n${delivery}\n\nDe werken worden automatisch op "verkocht" gezet op de website.`,
  });
  const m = (buyerMail[meta.lang as keyof typeof buyerMail] || buyerMail.en)(meta, payment.amount.value, list, formatPriceIn((meta.lang as Lang) || 'en', meta.shipping), delivery);
  await sendMail({ to: meta.email, replyTo: ownerEmail(), subject: m.subject, text: m.text + `\n\nRoman van Gelder\n${site.url}` });
  await client.payments.update(payment.id, { metadata: { ...meta, notified: true } } as any).catch((e) => console.error('metadata update failed', e));
  return new NextResponse('ok');
}
