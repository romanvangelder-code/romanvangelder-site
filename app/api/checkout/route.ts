import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getArtwork } from '@/lib/content';
import { shippingFor, site } from '@/lib/site';
import { mollie, baseUrl, type OrderMeta } from '@/lib/mollie';
import { href, isLang, type Lang } from '@/lib/i18n';

export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  if (!b) return NextResponse.json({ error: 'Invalid request' }, { status: 400 });

  const handles: string[] = Array.isArray(b.items) ? [...new Set(b.items.map(String))].slice(0, 20) as string[] : [];
  const works = handles.map((h) => getArtwork(h));
  if (!works.length || works.some((w) => !w)) return NextResponse.json({ error: 'One of the paintings could not be found.' }, { status: 400 });
  const sold = works.filter((w) => w!.status === 'sold');
  if (sold.length) return NextResponse.json({ error: `Sorry, already sold: ${sold.map((w) => w!.title).join(', ')}` }, { status: 409 });

  const lang: Lang = isLang(String(b.lang)) ? (String(b.lang) as Lang) : 'en';
  const pickup = !!b.pickup;
  const country = String(b.country || 'NL').toUpperCase();
  const s = (v: unknown, n = 200) => String(v ?? '').slice(0, n).trim();
  const name = s(b.name), email = s(b.email);
  if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return NextResponse.json({ error: 'Please fill in your name and email.' }, { status: 400 });
  if (!pickup && (!s(b.address) || !s(b.postalCode) || !s(b.city))) return NextResponse.json({ error: 'Please fill in your address.' }, { status: 400 });
  if (!b.terms) return NextResponse.json({ error: 'Please accept the terms.' }, { status: 400 });

  let shipping: number;
  try { shipping = shippingFor(country, pickup); } catch { return NextResponse.json({ error: 'Sorry, I do not ship to this country yet. Please contact me.' }, { status: 400 }); }

  const subtotal = works.reduce((sum, w) => sum + w!.price, 0);
  const total = subtotal + shipping;
  const ref = 'RVG-' + Date.now().toString(36).toUpperCase().slice(-6);
  const meta: OrderMeta = {
    ref, items: handles, name, email, phone: s(b.phone, 40), country, pickup, shipping, lang,
    ...(pickup ? {} : { address: s(b.address), postalCode: s(b.postalCode, 20), city: s(b.city, 100) }),
  };
  const base = baseUrl(req);
  try {
    const payment = await mollie().payments.create({
      amount: { currency: 'EUR', value: total.toFixed(2) },
      description: `${site.name} ${ref}: ${works.map((w) => w!.title).join(', ')}`.slice(0, 255),
      redirectUrl: `${base}${href(lang, '/order')}`,
      ...(base.startsWith('https://') ? { webhookUrl: `${base}/api/mollie-webhook` } : {}),
      metadata: meta,
      // Betaalpagina in de taal van de website; op de Engelse site op basis van het land.
      locale: lang === 'nl' ? 'nl_NL' : lang === 'de' ? 'de_DE' : lang === 'fr' ? 'fr_FR' : country === 'NL' ? 'nl_NL' : country === 'DE' ? 'de_DE' : country === 'FR' ? 'fr_FR' : country === 'BE' ? 'nl_BE' : 'en_US',
    } as any);
    const jar = await cookies();
    jar.set('rvg_payment', payment.id, { httpOnly: true, secure: base.startsWith('https://'), sameSite: 'lax', maxAge: 60 * 60 * 24, path: '/' });
    return NextResponse.json({ checkoutUrl: payment.getCheckoutUrl() });
  } catch (e) {
    console.error('Mollie error', e);
    return NextResponse.json({ error: 'Payment could not be started. Please try again or contact me.' }, { status: 500 });
  }
}
