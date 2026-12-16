import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { sendMail, ownerEmail } from '@/lib/mail';

// Nieuwsbriefaanmelding: je krijgt altijd een mail met het nieuwe adres.
// Is RESEND_API_KEY ingesteld, dan komt het adres ook in Resend → Contacts (optioneel RESEND_SEGMENT_ID).
export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  if (!b || b.website) return NextResponse.json({ ok: true }); // honeypot
  const email = String(b.email || '').trim().toLowerCase().slice(0, 200);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
  const key = process.env.RESEND_API_KEY;
  let stored = false;
  if (key) {
    const segment = process.env.RESEND_SEGMENT_ID;
    const { error } = await new Resend(key).contacts.create({ email, unsubscribed: false, ...(segment ? { segments: [{ id: segment }] } : {}) });
    stored = !error || /already exists/i.test(error.message || '');
    if (!stored) console.error('Resend contact error', error);
  }
  const mailed = await sendMail({ to: ownerEmail(), subject: `Nieuwe nieuwsbriefaanmelding: ${email}`, text: `${email} heeft zich aangemeld voor de nieuwsbrief.` });
  if (!stored && !mailed) return NextResponse.json({ error: 'Signing up failed. Please try again later.' }, { status: 500 });
  return NextResponse.json({ ok: true });
}
