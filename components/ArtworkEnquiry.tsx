'use client';
import { useState } from 'react';
import { useLang } from './Lang';
import { track } from '@/lib/analytics';

type Mode = 'question' | 'reservation' | 'home';

// Persoonlijk contact vanaf de productpagina: een vraag stellen, 48 uur reserveren of een bezoek aan huis aanvragen.
// Alles komt als e-mail binnen via /api/contact, met de titel van het werk in het onderwerp.
export default function ArtworkEnquiry({ title, available }: { title: string; available: boolean }) {
  const { lang, t: d } = useLang();
  const t = d.enquiry;
  const f = d.form;
  const [mode, setMode] = useState<Mode | null>(null);
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  function open(m: Mode) {
    setMode(m);
    setState('idle');
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!mode) return;
    setState('sending');
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...data, kind: mode, subject: title, lang }) });
    if (res.ok) track('generate_lead', { form: mode, item_name: title });
    setState(res.ok ? 'sent' : 'error');
  }

  const prefill = mode === 'reservation' ? t.reservation(title) : mode === 'home' ? t.home(title) : t.question(title);

  return (
    <div className="enquiry">
      <div className="enquiry-actions">
        <button type="button" className="btn btn-outline" onClick={() => open('question')} aria-expanded={mode === 'question'}>{t.ask}</button>
        {available && <button type="button" className="btn btn-outline" onClick={() => open('reservation')} aria-expanded={mode === 'reservation'}>{t.reserve}</button>}
      </div>
      {available && (
        <p className="enquiry-home">
          <strong>{t.homeTitle}</strong> {t.homeText}{' '}
          <button type="button" className="linkish" onClick={() => open('home')}>{t.homeLink}</button>
        </p>
      )}
      {mode && (state === 'sent' ? (
        <p className="notice">{t.sent}</p>
      ) : (
        <form className="form enquiry-form" onSubmit={onSubmit} key={mode}>
          <div className="row">
            <label>{f.name}<input name="name" required autoComplete="name" /></label>
            <label>{f.email}<input name="email" type="email" required autoComplete="email" /></label>
          </div>
          <label>{f.message}<textarea name="message" rows={4} required defaultValue={prefill} /></label>
          <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          {mode === 'reservation' && <p className="muted" style={{ margin: 0, fontSize: 13 }}>{t.reserveNote}</p>}
          {state === 'error' && <p className="notice error">{f.error}</p>}
          <div className="enquiry-actions">
            <button className="btn" disabled={state === 'sending'}>{state === 'sending' ? f.sending : f.send}</button>
            <button type="button" className="linkish" onClick={() => setMode(null)}>{t.close}</button>
          </div>
        </form>
      ))}
    </div>
  );
}
