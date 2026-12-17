import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { sendMail, ownerEmail } from '@/lib/mail';

// Nieuwsbriefaanmelding.
// - Is MAILERLITE_API_KEY ingesteld, dan komt het adres in MailerLite, in de groep "Nieuwsbrief"
//   (of de groep uit MAILERLITE_GROUP_ID).
// - Anders, als RESEND_API_KEY is ingesteld, in Resend → Contacts (optioneel RESEND_SEGMENT_ID).
// - Je krijgt altijd een mail met het nieuwe adres.
const DEFAULT_MAILERLITE_GROUP = '207128679100188270'; // groep "Nieuwsbrief"

async function addToMailerLite(key: string, email: string) {
  const group = process.env.MAILERLITE_GROUP_ID || DEFAULT_MAILERLITE_GROUP;
  try {
    const res = await fetch('https://connect.mailerlite.com/api/subscribers', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key.trim()}`, 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ email, groups: [group] }),
    });
    if (!res.ok) console.error('MailerLite error', res.status, await res.text().catch(() => ''));
    return res.ok;
  } catch (err) {
    console.error('MailerLite error', err);
    return false;
  }
}

async function addToResend(key: string, email: string) {
  const segment = process.env.RESEND_SEGMENT_ID;
  const { error } = await new Resend(key).contacts.create({ email, unsubscribed: false, ...(segment ? { segments: [{ id: segment }] } : {}) });
  const ok = !error || /already exists/i.test(error.message || '');
  if (!ok) console.error('Resend contact error', error);
  return ok;
}

export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  if (!b || b.website) return NextResponse.json({ ok: true }); // honeypot
  const email = String(b.email || '').trim().toLowerCase().slice(0, 200);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
  const mlKey = process.env.MAILERLITE_API_KEY;
  const resendKey = process.env.RESEND_API_KEY;
  let stored = false;
  if (mlKey) stored = await addToMailerLite(mlKey, email);
  else if (resendKey) stored = await addToResend(resendKey, email);
  const mailed = await sendMail({
    to: ownerEmail(),
    subject: `Nieuwe nieuwsbriefaanmelding: ${email}`,
    text: `${email} heeft zich aangemeld voor de nieuwsbrief.${mlKey ? (stored ? ' Het adres staat in MailerLite.' : ' Let op: toevoegen aan MailerLite is mislukt, zet het adres er zelf in.') : ''}`,
  });
  if (!stored && !mailed) return NextResponse.json({ error: 'Signing up failed. Please try again later.' }, { status: 500 });
  return NextResponse.json({ ok: true });
}
