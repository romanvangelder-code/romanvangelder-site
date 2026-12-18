import { NextResponse } from 'next/server';
import { mollie, type OrderMeta } from '@/lib/mollie';
import { getArtwork } from '@/lib/content';
import { markSold } from '@/lib/github';
import { sendMail, ownerEmail } from '@/lib/mail';
import { formatPrice, site } from '@/lib/site';
import { formatPriceIn, type Lang } from '@/lib/i18n';
import { baseUrl } from '@/lib/mollie';
import { giftCardPdf, isGift, type GiftMeta } from '@/lib/giftcard';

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
  if (isGift(meta)) {
    await giftPaid(meta as unknown as GiftMeta, payment.id, payment.amount.value, baseUrl(req));
    await client.payments.update(payment.id, { metadata: { ...meta, notified: true } } as any).catch((e) => console.error('metadata update failed', e));
    return new NextResponse('ok');
  }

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

// Cadeaubon betaald: PDF maken, naar de koper mailen (digitaal) en Roman een melding met de PDF sturen.
type GiftMail = (m: GiftMeta, date: string) => { subject: string; text: string };
const giftMail: Record<Lang, GiftMail> = {
  en: (m, d) => ({
    subject: `Your gift card ${m.code} – ${site.name}`,
    text: `Dear ${m.name},\n\nThank you for buying a gift card worth €${m.amount}!\n\n${m.delivery === 'post' ? `I will print it on beautiful paper and post it within two working days to:\n${m.address}\n${m.postalCode} ${m.city}` : 'You will find the gift card attached as a PDF. You can forward it or print it on A5.'}\n\nCode: ${m.code}\nValid until: ${d}\n\nThe recipient can redeem it for a commissioned painting or a work from the collection. To use it, they simply mention the code when ordering or requesting a commission.\n\nWarm regards,`,
  }),
  nl: (m, d) => ({
    subject: `Je cadeaubon ${m.code} – ${site.name}`,
    text: `Beste ${m.name},\n\nDank je wel voor het kopen van een cadeaubon ter waarde van € ${m.amount}!\n\n${m.delivery === 'post' ? `Ik print hem op mooi papier en stuur hem binnen twee werkdagen naar:\n${m.address}\n${m.postalCode} ${m.city}` : 'De cadeaubon zit als PDF in de bijlage. Je kunt hem doorsturen of op A5 printen.'}\n\nCode: ${m.code}\nGeldig tot: ${d}\n\nDe ontvanger kan hem besteden aan een schilderij in opdracht of een werk uit de collectie. Noem de code bij een bestelling of opdrachtaanvraag.\n\nHartelijke groet,`,
  }),
  de: (m, d) => ({
    subject: `Ihr Gutschein ${m.code} – ${site.name}`,
    text: `Liebe/r ${m.name},\n\nvielen Dank für den Kauf eines Gutscheins im Wert von ${m.amount} €!\n\n${m.delivery === 'post' ? `Ich drucke ihn auf schönem Papier und schicke ihn innerhalb von zwei Werktagen an:\n${m.address}\n${m.postalCode} ${m.city}` : 'Den Gutschein finden Sie als PDF im Anhang. Sie können ihn weiterleiten oder auf A5 drucken.'}\n\nCode: ${m.code}\nGültig bis: ${d}\n\nEinlösbar für ein Auftragsgemälde oder ein Werk aus der Kollektion. Bitte den Code bei der Bestellung oder Auftragsanfrage angeben.\n\nHerzliche Grüße`,
  }),
  fr: (m, d) => ({
    subject: `Votre carte cadeau ${m.code} – ${site.name}`,
    text: `Bonjour ${m.name},\n\nMerci d’avoir acheté une carte cadeau d’une valeur de ${m.amount} € !\n\n${m.delivery === 'post' ? `Je l’imprime sur un beau papier et l’envoie sous deux jours ouvrés à :\n${m.address}\n${m.postalCode} ${m.city}` : 'Vous trouverez la carte cadeau en PDF en pièce jointe. Vous pouvez la transférer ou l’imprimer en A5.'}\n\nCode : ${m.code}\nValable jusqu’au : ${d}\n\nÀ utiliser pour un tableau sur commande ou une œuvre de la collection, en mentionnant le code lors de la commande.\n\nBien cordialement,`,
  }),
};

async function giftPaid(m: GiftMeta, paymentId: string, paid: string, base: string) {
  let pdf: Uint8Array | null = null;
  try { pdf = await giftCardPdf(m, base); } catch (e) { console.error('gift card pdf failed', e); }
  const file = pdf ? [{ filename: `cadeaubon-${m.code}.pdf`, content: pdf }] : undefined;
  const lang = (m.lang || 'en') as Lang;
  const date = new Date(m.validUntil).toLocaleDateString({ en: 'en-GB', nl: 'nl-NL', de: 'de-DE', fr: 'fr-FR' }[lang], { day: 'numeric', month: 'long', year: 'numeric' });
  await sendMail({
    to: ownerEmail(),
    replyTo: m.email,
    subject: `Cadeaubon verkocht: € ${m.amount} (${m.code})${m.delivery === 'post' ? ' – per post versturen' : ''}`,
    text: `Er is een cadeaubon verkocht!\n\nCode: ${m.code}\nWaarde: € ${m.amount}\nGeldig tot: ${m.validUntil}\nBetaald: € ${paid} (Mollie ${paymentId}, bestelling ${m.ref})\n\nVoor: ${m.to || '-'}\nVan: ${m.from || '-'}\nBoodschap: ${m.message || '-'}\n\nKoper: ${m.name}\nE-mail: ${m.email}\nTaal: ${lang}\n\n${m.delivery === 'post' ? `PER POST VERSTUREN (PDF in de bijlage, op A5 printen):\n${m.address}\n${m.postalCode} ${m.city}` : 'Digitaal: de koper krijgt de PDF per e-mail.'}${pdf ? '' : '\n\nLet op: de PDF kon niet worden gemaakt. Stuur de koper zelf de code.'}\n\nBewaar deze mail: zo kun je de code controleren als hij wordt ingewisseld.`,
    attachments: file,
  });
  const mail = (giftMail[lang] || giftMail.en)(m, date);
  await sendMail({ to: m.email, replyTo: ownerEmail(), subject: mail.subject, text: mail.text + `\n\nRoman van Gelder\n${site.url}`, attachments: m.delivery === 'digital' ? file : undefined });
}
