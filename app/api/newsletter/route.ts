import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { sendMail, ownerEmail } from '@/lib/mail';

// Nieuwsbriefaanmelding: het e-mailadres komt in Resend → Contacts.
// Vanuit Resend verstuur je de nieuwsbrief (Broadcasts). Optioneel: RESEND_SEGMENT_ID voor een eigen lijst.
export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  if (!b || b.website) return NextResponse.json({ ok: true }); // honeypot
  const email = String(b.email || '').trim().toLowerCase().slice(0, 200);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
  const key = process.env.RESEND_API_KEY;
  if (!key) return NextResponse.json({ error: 'Newsletter is not configured yet.' }, { status: 500 });
  const resend = new Resend(key);
  const segment = process.env.RESEND_SEGMENT_ID;
  const { error } = await resend.contacts.create({ email, unsubscribed: false, ...(segment ? { segments: [{ id: segment }] } : {}) });
  if (error && !/already exists/i.test(error.message || '')) {
    console.error('Resend contact error', error);
    return NextResponse.json({ error: 'Signing up failed. Please try again later.' }, { status: 500 });
  }
  await sendMail({ to: ownerEmail(), subject: `Nieuwe nieuwsbriefaanmelding: ${email}`, text: `${email} heeft zich aangemeld voor de nieuwsbrief.` });
  return NextResponse.json({ ok: true });
}
