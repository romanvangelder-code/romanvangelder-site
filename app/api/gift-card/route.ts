import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { site } from '@/lib/site';
import { mollie, baseUrl } from '@/lib/mollie';
import { href, isLang, type Lang } from '@/lib/i18n';
import { giftMin, giftMax, giftPostPrice, makeCode, validUntil, type GiftMeta } from '@/lib/giftcard';

// Start de betaling van een cadeaubon. Na betaling maakt de webhook de PDF en mailt die.
export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  if (!b) return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  const lang: Lang = isLang(String(b.lang)) ? (String(b.lang) as Lang) : 'en';
  const s = (v: unknown, n = 60) => String(v ?? '').replace(/\s+/g, ' ').slice(0, n).trim();
  const amount = Math.round(Number(b.amount));
  if (!Number.isFinite(amount) || amount < giftMin || amount > giftMax) return NextResponse.json({ error: `Amount must be between €${giftMin} and €${giftMax}.` }, { status: 400 });
  const delivery = b.delivery === 'post' ? 'post' : 'digital';
  const name = s(b.name), email = s(b.email, 120);
  if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return NextResponse.json({ error: 'Please fill in your name and email.' }, { status: 400 });
  if (delivery === 'post' && (!s(b.address) || !s(b.postalCode, 12) || !s(b.city))) return NextResponse.json({ error: 'Please fill in the address.' }, { status: 400 });
  if (!b.terms) return NextResponse.json({ error: 'Please accept the terms.' }, { status: 400 });

  const meta: GiftMeta = {
    type: 'giftcard',
    ref: 'RVG-' + Date.now().toString(36).toUpperCase().slice(-6),
    code: makeCode(),
    amount,
    delivery,
    to: s(b.to, 40),
    from: s(b.from, 40),
    message: s(b.message, 160),
    name,
    email,
    lang,
    validUntil: validUntil(),
    ...(delivery === 'post' ? { address: s(b.address), postalCode: s(b.postalCode, 12), city: s(b.city, 50) } : {}),
  };
  const total = amount + (delivery === 'post' ? giftPostPrice : 0);
  const base = baseUrl(req);
  try {
    const payment = await mollie().payments.create({
      amount: { currency: 'EUR', value: total.toFixed(2) },
      description: `${site.name} ${meta.ref}: gift card €${amount}`,
      redirectUrl: `${base}${href(lang, '/order')}`,
      ...(base.startsWith('https://') ? { webhookUrl: `${base}/api/mollie-webhook` } : {}),
      metadata: meta,
      locale: lang === 'nl' ? 'nl_NL' : lang === 'de' ? 'de_DE' : lang === 'fr' ? 'fr_FR' : 'en_US',
    } as any);
    const jar = await cookies();
    jar.set('rvg_payment', payment.id, { httpOnly: true, secure: base.startsWith('https://'), sameSite: 'lax', maxAge: 60 * 60 * 24, path: '/' });
    return NextResponse.json({ checkoutUrl: payment.getCheckoutUrl() });
  } catch (e) {
    console.error('Mollie error', e);
    return NextResponse.json({ error: 'Payment could not be started. Please try again or contact me.' }, { status: 500 });
  }
}
