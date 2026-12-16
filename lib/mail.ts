import { Resend } from 'resend';
import { site } from './site';

// E-mail wordt verstuurd via Resend (resend.com). Zet RESEND_API_KEY, MAIL_FROM en MAIL_TO in Vercel.
export async function sendMail(opts: { to: string; subject: string; text: string; replyTo?: string }) {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.warn('RESEND_API_KEY ontbreekt; e-mail niet verstuurd:', opts.subject);
    return false;
  }
  const resend = new Resend(key);
  const { error } = await resend.emails.send({
    from: process.env.MAIL_FROM || `${site.name} <shop@romanvangelder.com>`,
    to: opts.to,
    subject: opts.subject,
    text: opts.text,
    replyTo: opts.replyTo,
  });
  if (error) {
    console.error('Resend error', error);
    return false;
  }
  return true;
}

export const ownerEmail = () => process.env.MAIL_TO || site.email;
