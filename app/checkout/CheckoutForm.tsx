'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useCart } from '@/components/Cart';
import { formatPrice, shippingFor, euCountries, intCountries } from '@/lib/site';
import { trackItems, toItem } from '@/lib/analytics';

const names = typeof Intl !== 'undefined' && 'DisplayNames' in Intl ? new Intl.DisplayNames(['en'], { type: 'region' }) : null;
const countries = ['NL', ...euCountries, ...intCountries].map((c) => ({ code: c, name: names?.of(c) || c })).sort((a, b) => (a.code === 'NL' ? -1 : b.code === 'NL' ? 1 : a.name.localeCompare(b.name)));

export default function CheckoutForm() {
  const { items, remove } = useCart();
  const [country, setCountry] = useState('NL');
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
      body: JSON.stringify({ ...data, pickup, terms: !!data.terms, items: items.map((i) => i.handle) }),
    });
    const json = await res.json().catch(() => ({}));
    if (res.ok && json.checkoutUrl) {
      window.location.href = json.checkoutUrl;
    } else {
      setError(json.error || 'Something went wrong. Please try again.');
      setBusy(false);
    }
  }

  if (!items.length) return <p>Your cart is empty. <Link href="/collections/all">View paintings</Link></p>;

  return (
    <div className="checkout">
      <form className="form" onSubmit={onSubmit}>
        <h2 style={{ fontSize: '1.5rem' }}>Your details</h2>
        <div className="row">
          <label>Full name<input name="name" required autoComplete="name" /></label>
          <label>Email<input name="email" type="email" required autoComplete="email" /></label>
        </div>
        <label>Phone (optional, for the courier)<input name="phone" type="tel" autoComplete="tel" /></label>
        <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <input type="checkbox" checked={pickup} onChange={(e) => setPickup(e.target.checked)} style={{ width: 'auto' }} />
          I will pick up the painting in Oud-Beijerland (free)
        </label>
        {!pickup && (
          <>
            <h2 style={{ fontSize: '1.5rem', marginTop: 12 }}>Delivery address</h2>
            <label>Country
              <select name="country" value={country} onChange={(e) => setCountry(e.target.value)} autoComplete="country">
                {countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
              </select>
            </label>
            <label>Street and house number<input name="address" required autoComplete="street-address" /></label>
            <div className="row">
              <label>Postal code<input name="postalCode" required autoComplete="postal-code" /></label>
              <label>City<input name="city" required autoComplete="address-level2" /></label>
            </div>
          </>
        )}
        <label style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
          <input type="checkbox" name="terms" required style={{ width: 'auto', marginTop: 6 }} />
          <span>I agree to the <Link href="/policies/terms-of-service" target="_blank">terms of service</Link> and have read the <Link href="/policies/refund-policy" target="_blank">refund policy</Link> and <Link href="/policies/privacy-policy" target="_blank">privacy policy</Link>.</span>
        </label>
        {error && <p className="notice error">{error}</p>}
        <button className="btn" disabled={busy}>{busy ? 'One moment…' : `Pay ${formatPrice(subtotal + shipping)}`}</button>
        <p className="muted" style={{ fontSize: 13, margin: 0 }}>You will be sent to Mollie to pay securely with iDEAL, credit card, Bancontact, PayPal and more.</p>
      </form>
      <div className="box" style={{ alignSelf: 'start' }}>
        <h2 style={{ fontSize: '1.5rem' }}>Order summary</h2>
        {items.map((i) => (
          <div className="line" key={i.handle}>
            <img src={i.image} alt="" />
            <div>{i.title}<div className="muted" style={{ fontSize: 13 }}>{i.size}</div><button className="linkish" onClick={() => remove(i.handle)}>Remove</button></div>
            <div>{formatPrice(i.price)}</div>
          </div>
        ))}
        <div className="totals">
          <div><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
          <div><span>Shipping</span><span>{shipping ? formatPrice(shipping) : 'Free'}</span></div>
          <div className="grand"><span>Total (incl. VAT where applicable)</span><span>{formatPrice(subtotal + shipping)}</span></div>
        </div>
      </div>
    </div>
  );
}
