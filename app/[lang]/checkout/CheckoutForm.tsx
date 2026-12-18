'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useCart } from '@/components/Cart';
import { shippingFor, euCountries, intCountries } from '@/lib/site';
import { formatPriceIn, type Lang } from '@/lib/i18n';
import { useLang } from '@/components/Lang';
import { trackItems, toItem } from '@/lib/analytics';

// Landenlijst in de taal van de bezoeker; het land van die taal staat bovenaan.
const first: Record<Lang, string> = { en: 'NL', nl: 'NL', de: 'DE', fr: 'FR' };
function countryList(lang: Lang) {
  const names = typeof Intl !== 'undefined' && 'DisplayNames' in Intl ? new Intl.DisplayNames([lang], { type: 'region' }) : null;
  const top = first[lang];
  return ['NL', ...euCountries, ...intCountries].map((c) => ({ code: c, name: names?.of(c) || c })).sort((a, b) => (a.code === top ? -1 : b.code === top ? 1 : a.name.localeCompare(b.name, lang)));
}

export default function CheckoutForm() {
  const { items, remove } = useCart();
  const { lang, t: d, href, to } = useLang();
  const t = d.checkout;
  const formatPrice = (n: number) => formatPriceIn(lang, n);
  const countries = countryList(lang);
  const [country, setCountry] = useState(first[lang]);
  const [pickup, setPickup] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const subtotal = items.reduce((s, i) => s + i.price, 0);
  const shipping = shippingFor(country, pickup);
  // De winkelwagen komt pas na het laden uit localStorage; verstuur begin_checkout zodra er werken in zitten.
  const started = useRef(false);
  useEffect(() => {
    if (started.current || !items.length) return;
    started.current = true;
    trackItems('begin_checkout', items.map(toItem));
  }, [items]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError('');
    trackItems('add_payment_info', items.map(toItem), { shipping_tier: pickup ? 'pickup' : country });
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const res = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...data, pickup, terms: !!data.terms, items: items.map((i) => i.handle), lang }),
    });
    const json = await res.json().catch(() => ({}));
    if (res.ok && json.checkoutUrl) {
      window.location.href = json.checkoutUrl;
    } else {
      setError(lang === 'en' ? json.error || t.error : t.error);
      setBusy(false);
    }
  }

  if (!items.length) return <p>{t.empty} <Link href={href('/collections/all')}>{d.common.viewPaintings}</Link></p>;

  return (
    <div className="checkout">
      <form className="form" onSubmit={onSubmit}>
        <h2 style={{ fontSize: '1.5rem' }}>{t.details}</h2>
        <div className="row">
          <label>{t.name}<input name="name" required autoComplete="name" /></label>
          <label>{t.email}<input name="email" type="email" required autoComplete="email" /></label>
        </div>
        <label>{t.phone}<input name="phone" type="tel" autoComplete="tel" /></label>
        <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <input type="checkbox" checked={pickup} onChange={(e) => setPickup(e.target.checked)} style={{ width: 'auto' }} />
          {t.pickup}
        </label>
        {!pickup && (
          <>
            <h2 style={{ fontSize: '1.5rem', marginTop: 12 }}>{t.address}</h2>
            <label>{t.country}
              <select name="country" value={country} onChange={(e) => setCountry(e.target.value)} autoComplete="country">
                {countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
              </select>
            </label>
            <label>{t.street}<input name="address" required autoComplete="street-address" /></label>
            <div className="row">
              <label>{t.postalCode}<input name="postalCode" required autoComplete="postal-code" /></label>
              <label>{t.city}<input name="city" required autoComplete="address-level2" /></label>
            </div>
          </>
        )}
        <label style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
          <input type="checkbox" name="terms" required style={{ width: 'auto', marginTop: 6 }} />
          <span>{t.agreeBefore}<Link href={to('/policies/terms-of-service')} target="_blank">{t.terms}</Link>{t.agreeMiddle}<Link href={to('/policies/refund-policy')} target="_blank">{t.refund}</Link>{t.and}<Link href={to('/policies/privacy-policy')} target="_blank">{t.privacy}</Link>{t.agreeAfter}</span>
        </label>
        {error && <p className="notice error">{error}</p>}
        <button className="btn" disabled={busy}>{busy ? t.busy : t.pay(formatPrice(subtotal + shipping))}</button>
        <p className="muted" style={{ fontSize: 13, margin: 0 }}>{t.mollie}</p>
      </form>
      <div className="box" style={{ alignSelf: 'start' }}>
        <h2 style={{ fontSize: '1.5rem' }}>{t.summary}</h2>
        {items.map((i) => (
          <div className="line" key={i.handle}>
            <img src={i.image} alt="" />
            <div>{i.title}<div className="muted" style={{ fontSize: 13 }}>{i.size}</div><button className="linkish" onClick={() => remove(i.handle)}>{d.cart.remove}</button></div>
            <div>{formatPrice(i.price)}</div>
          </div>
        ))}
        <div className="totals">
          <div><span>{d.cart.subtotal}</span><span>{formatPrice(subtotal)}</span></div>
          <div><span>{t.shipping}</span><span>{shipping ? formatPrice(shipping) : t.free}</span></div>
          <div className="grand"><span>{t.total}</span><span>{formatPrice(subtotal + shipping)}</span></div>
        </div>
      </div>
    </div>
  );
}
