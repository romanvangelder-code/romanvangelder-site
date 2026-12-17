'use client';
import { useState } from 'react';
import { track } from '@/lib/analytics';

export default function ContactForm({ kind = 'contact', subject }: { kind?: 'contact' | 'commission'; subject?: string }) {
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState('sending');
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...data, kind, subject }) });
    if (res.ok) track('generate_lead', { form: kind });
    setState(res.ok ? 'sent' : 'error');
  }
  if (state === 'sent') return <p className="notice">Thank you for your message! I will get back to you within two working days.</p>;
  return (
    <form className="form" onSubmit={onSubmit}>
      <div className="row">
        <label>Name<input name="name" required autoComplete="name" /></label>
        <label>Email<input name="email" type="email" required autoComplete="email" /></label>
      </div>
      {kind === 'commission' && (
        <div className="row">
          <label>Subject (pet, portrait, flowers…)<input name="topic" /></label>
          <label>Preferred size<input name="size" placeholder="e.g. 30×30 cm" /></label>
        </div>
      )}
      <label>{kind === 'commission' ? 'Tell me about your idea' : 'Message'}<textarea name="message" rows={6} required /></label>
      <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      {kind === 'commission' && <p className="muted" style={{ margin: 0, fontSize: 13 }}>You can send your photos by replying to my email.</p>}
      {state === 'error' && <p className="notice error">Something went wrong. Please email contact@romanvangelder.com directly.</p>}
      <button className="btn" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send'}</button>
    </form>
  );
}
