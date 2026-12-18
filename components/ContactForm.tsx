'use client';
import { useState } from 'react';
import { useLang } from './Lang';
import { track } from '@/lib/analytics';

export default function ContactForm({ kind = 'contact', subject }: { kind?: 'contact' | 'commission'; subject?: string }) {
  const { lang, t: d } = useLang();
  const t = d.form;
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState('sending');
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...data, kind, subject, lang }) });
    if (res.ok) track('generate_lead', { form: kind });
    setState(res.ok ? 'sent' : 'error');
  }
  if (state === 'sent') return <p className="notice">{t.thanks}</p>;
  return (
    <form className="form" onSubmit={onSubmit}>
      <div className="row">
        <label>{t.name}<input name="name" required autoComplete="name" /></label>
        <label>{t.email}<input name="email" type="email" required autoComplete="email" /></label>
      </div>
      {kind === 'commission' && (
        <div className="row">
          <label>{t.topic}<input name="topic" /></label>
          <label>{t.size}<input name="size" placeholder={t.sizePlaceholder} /></label>
        </div>
      )}
      <label>{kind === 'commission' ? t.idea : t.message}<textarea name="message" rows={6} required /></label>
      <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      {kind === 'commission' && <p className="muted" style={{ margin: 0, fontSize: 13 }}>{t.photos}</p>}
      {state === 'error' && <p className="notice error">{t.error}</p>}
      <button className="btn" disabled={state === 'sending'}>{state === 'sending' ? t.sending : t.send}</button>
    </form>
  );
}
