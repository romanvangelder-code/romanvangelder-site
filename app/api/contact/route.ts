import { NextResponse } from 'next/server';
import { sendMail, ownerEmail } from '@/lib/mail';

export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  if (!b || b.website) return NextResponse.json({ ok: true }); // honeypot: spam stil negeren
  const name = String(b.name || '').slice(0, 200).trim();
  const email = String(b.email || '').slice(0, 200).trim();
  const message = String(b.message || '').slice(0, 5000).trim();
  if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !message) {
    return NextResponse.json({ error: 'Please fill in your name, email and message.' }, { status: 400 });
  }
  const isCommission = b.kind === 'commission';
  const artwork = String(b.subject || '').slice(0, 200).trim();
  const kinds: Record<string, string> = { question: 'Vraag over', reservation: 'Reservering 48 uur', home: 'Bezoek aan huis' };
  const label = kinds[String(b.kind)];
  const lines = [
    `Naam: ${name}`,
    `E-mail: ${email}`,
    b.lang && b.lang !== 'en' ? `Taal van de website: ${({ nl: 'Nederlands', de: 'Duits', fr: 'Frans' } as Record<string, string>)[String(b.lang)] || String(b.lang).slice(0, 5)}` : '',
    label && artwork ? `Schilderij: ${artwork}` : '',
    isCommission ? `Onderwerp: ${String(b.topic || '-').slice(0, 200)}` : '',
    isCommission ? `Gewenst formaat: ${String(b.size || '-').slice(0, 200)}` : '',
    '',
    message,
  ].filter((l) => l !== '');
  const ok = await sendMail({
    to: ownerEmail(),
    replyTo: email,
    subject: label ? `${label}: ${artwork || '-'} (${name})` : `${isCommission ? 'Opdrachtaanvraag' : 'Contactformulier'}: ${name}`,
    text: lines.join('\n'),
  });
  return ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: 'Mail failed' }, { status: 500 });
}
