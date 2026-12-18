import nodemailer from 'nodemailer';
import { Resend } from 'resend';
import { site } from './site';

// E-mail gaat via je eigen SMTP-server (bijv. TransIP) als SMTP_HOST is ingesteld,
// anders via Resend (RESEND_API_KEY). MAIL_FROM en MAIL_TO bepalen afzender en ontvanger.
const from = () => process.env.MAIL_FROM || `${site.name} <shop@romanvangelder.com>`;

export type Attachment = { filename: string; content: Uint8Array };

export async function sendMail(opts: { to: string; subject: string; text: string; replyTo?: string; attachments?: Attachment[] }) {
  if (process.env.SMTP_HOST) {
    try {
      const port = Number(process.env.SMTP_PORT || 465);
      const transport = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port,
        secure: port === 465,
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      });
      await transport.sendMail({ from: from(), to: opts.to, subject: opts.subject, text: opts.text, replyTo: opts.replyTo, attachments: opts.attachments?.map((a) => ({ filename: a.filename, content: Buffer.from(a.content) })) });
      return true;
    } catch (e) {
      console.error('SMTP error', e instanceof Error ? e.message : e);
      return false;
    }
  }
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.warn('Geen SMTP_HOST of RESEND_API_KEY; e-mail niet verstuurd:', opts.subject);
    return false;
  }
  const { error } = await new Resend(key).emails.send({ from: from(), to: opts.to, subject: opts.subject, text: opts.text, replyTo: opts.replyTo, attachments: opts.attachments?.map((a) => ({ filename: a.filename, content: Buffer.from(a.content) })) });
  if (error) {
    console.error('Resend error', error);
    return false;
  }
  return true;
}

export const ownerEmail = () => process.env.MAIL_TO || site.email;
