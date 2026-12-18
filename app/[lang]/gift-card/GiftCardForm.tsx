'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useLang } from '@/components/Lang';
import { formatPriceIn } from '@/lib/i18n';
import { giftAmounts, giftMin, giftMax, giftPostPrice, giftValidYears } from '@/lib/giftcard';
import { trackItems } from '@/lib/analytics';

export default function GiftCardForm() {
  const { lang, t: d, to: u } = useLang();
  const g = d.gift;
  const [choice, setChoice] = useState<number | 'own'>(giftAmounts[1]);
  const [own, setOwn] = useState('');
  const [delivery, setDelivery] = useState<'digital' | 'post'>('digital');
  const [toName, setToName] = useState('');
  const [fromName, setFromName] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const amount = choice === 'own' ? Math.round(Number(own) || 0) : choice;
  const valid = amount >= giftMin && amount <= giftMax;
  const total = amount + (delivery === 'post' ? giftPostPrice : 0);
  const price = (n: number) => formatPriceIn(lang, n);
  const until = new Date();
  until.setFullYear(until.getFullYear() + giftValidYears);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!valid) return;
    setBusy(true);
    setError('');
    const data = Object.fromEntries(new FormData(e.currentTarget));
    trackItems('begin_checkout', [{ item_id: 'gift-card', item_name: 'Gift card', price: amount, quantity: 1 }]);
    const res = await fetch('/api/gift-card', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...data, amount, delivery, to: toName, from: fromName, message, terms: !!data.terms, lang }),
    });
    const json = await res.json().catch(() => ({}));
    if (res.ok && json.checkoutUrl) window.location.href = json.checkoutUrl;
    else { setError(json.error || d.form.error); setBusy(false); }
  }

  return (
    <div className="product" style={{ alignItems: 'start' }}>
      <div>
        <div className="gv" aria-label={g.preview}>
          <div className="gv-inner">
            <div className="gv-art"><img src="/images/artworks/tangerine-dream/1.jpg" alt="" /></div>
            <div className="gv-text">
              <img src="/images/site/logo.png" alt="" className="gv-logo" />
              <div className="gv-kicker">{g.kicker}</div>
              <div className="gv-title">{g.cardTitle[0]}<br />{g.cardTitle[1]}</div>
              <div className="gv-amount">{valid ? price(amount) : '€ …'}</div>
              <div className="gv-lines">
                <div><span>{g.cardTo}</span><em>{toName || '\u00a0'}</em></div>
                <div><span>{g.cardFrom}</span><em>{fromName || '\u00a0'}</em></div>
              </div>
              {message && <p className="gv-msg">“{message}”</p>}
              <div className="gv-foot"><span>Code RVG-XXXX-XXXX</span><span>{g.validUntil} {until.toLocaleDateString(lang === 'en' ? 'en-GB' : lang)}</span></div>
            </div>
          </div>
        </div>
        <p className="muted center" style={{ fontSize: 13, marginTop: 12 }}>{g.preview}</p>
      </div>
      <div className="product-info">
        <h1>{g.title}</h1>
        <p className="price">{g.from} {price(giftAmounts[0])}</p>
        <p>{g.intro}</p>
        <form className="form" onSubmit={onSubmit}>
          <div className="gv-label">{g.amount}</div>
          <div className="gv-chips" role="radiogroup" aria-label={g.amount}>
            {giftAmounts.map((a) => <button type="button" role="radio" aria-checked={choice === a} key={a} className={`gv-chip${choice === a ? ' on' : ''}`} onClick={() => setChoice(a)}>{price(a)}</button>)}
            <button type="button" role="radio" aria-checked={choice === 'own'} className={`gv-chip${choice === 'own' ? ' on' : ''}`} onClick={() => setChoice('own')}>{g.own}</button>
          </div>
          {choice === 'own' && <label>{g.ownLabel} ({price(giftMin)} – {price(giftMax)})<input type="number" inputMode="numeric" min={giftMin} max={giftMax} step={1} value={own} onChange={(e) => setOwn(e.target.value)} required /></label>}
          <div className="gv-label">{g.how}</div>
          <div className="gv-chips" role="radiogroup" aria-label={g.how}>
            <button type="button" role="radio" aria-checked={delivery === 'digital'} className={`gv-chip${delivery === 'digital' ? ' on' : ''}`} onClick={() => setDelivery('digital')}>{g.digital}</button>
            <button type="button" role="radio" aria-checked={delivery === 'post'} className={`gv-chip${delivery === 'post' ? ' on' : ''}`} onClick={() => setDelivery('post')}>{g.post}</button>
          </div>
          <div className="row">
            <label>{g.to}<input value={toName} maxLength={40} onChange={(e) => setToName(e.target.value)} /></label>
            <label>{g.fromL}<input value={fromName} maxLength={40} onChange={(e) => setFromName(e.target.value)} /></label>
          </div>
          <label>{g.message}<textarea rows={2} maxLength={160} value={message} onChange={(e) => setMessage(e.target.value)} /></label>
          <div className="gv-label">{g.yourDetails}</div>
          <div className="row">
            <label>{g.name}<input name="name" required autoComplete="name" /></label>
            <label>{g.email}<input name="email" type="email" required autoComplete="email" /></label>
          </div>
          {delivery === 'post' && (
            <>
              <label>{g.address}<input name="address" required autoComplete="street-address" /></label>
              <div className="row">
                <label>{g.postalCode}<input name="postalCode" required autoComplete="postal-code" /></label>
                <label>{g.city}<input name="city" required autoComplete="address-level2" /></label>
              </div>
            </>
          )}
          <label style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
            <input type="checkbox" name="terms" required style={{ width: 'auto', marginTop: 6 }} />
            <span><Link href={u('/policies/terms-of-service')} target="_blank">{g.terms}</Link></span>
          </label>
          {error && <p className="notice error">{error}</p>}
          <button className="btn btn-block" disabled={busy || !valid}>{busy ? d.form.sending : `${g.buy}${valid ? ` · ${price(total)}` : ''}`}</button>
        </form>
        <ul className="trust">{g.trust.map((t) => <li key={t}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M5 12l5 5L20 7" /></svg><span>{t}</span></li>)}</ul>
      </div>
    </div>
  );
}
