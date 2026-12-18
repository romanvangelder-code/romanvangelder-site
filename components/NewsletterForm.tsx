'use client';
import { useState } from 'react';
import { useLang } from './Lang';
import { track } from '@/lib/analytics';

export default function NewsletterForm() {
  const { lang, t: d } = useLang();
  const t = d.newsletter;
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [msg, setMsg] = useState('');
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState('sending');
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const res = await fetch('/api/newsletter', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...data, lang }) });
    const json = await res.json().catch(() => ({}));
    if (res.ok) { track('sign_up', { method: 'newsletter' }); setState('done'); }
    else { setState('error'); setMsg(lang === 'en' ? json.error || t.error : t.error); }
  }
  if (state === 'done') return <p className="newsletter-done">{t.done}</p>;
  return (
    <form className="newsletter" onSubmit={onSubmit}>
      <label className="sr" htmlFor="nl-email">{t.email}</label>
      <input id="nl-email" name="email" type="email" required placeholder={t.email} autoComplete="email" />
      <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <button aria-label={t.signUp} disabled={state === 'sending'}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 12h16m-6-6 6 6-6 6" /></svg>
      </button>
      {state === 'error' && <p className="newsletter-error">{msg}</p>}
    </form>
  );
}
