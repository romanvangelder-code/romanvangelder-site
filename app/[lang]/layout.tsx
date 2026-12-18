import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Inter, Ovo } from 'next/font/google';
import '../globals.css';
import { site, menuFor } from '@/lib/site';
import { dict, isLang, locales, ogLocale, alternates, type Lang } from '@/lib/i18n';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { CartProvider } from '@/components/Cart';
import Consent from '@/components/Consent';
import JsonLd from '@/components/JsonLd';
import { LangProvider } from '@/components/Lang';
import LangBanner from '@/components/LangBanner';
import { personLd, organizationLd, websiteLd } from '@/lib/schema';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const ovo = Ovo({ subsets: ['latin'], weight: '400', variable: '--font-ovo', display: 'swap' });

type Props = { children: React.ReactNode; params: Promise<{ lang: string }> };

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang: l } = await params;
  const lang = (isLang(l) ? l : 'en') as Lang;
  const t = dict(lang);
  return {
    metadataBase: new URL(site.url),
    title: { default: t.site.title, template: '%s' },
    description: t.site.description,
    applicationName: site.name,
    authors: [{ name: site.artist, url: site.url }],
    creator: site.artist,
    icons: { icon: '/images/site/favicon.png', apple: '/images/site/favicon.png' },
    verification: { google: site.googleSiteVerification },
    openGraph: { type: 'website', siteName: site.name, locale: ogLocale[lang], images: ['/images/site/hero.jpg'] },
    twitter: { card: 'summary_large_image' },
    alternates: alternates(lang, '/'),
  };
}

export default async function RootLayout({ children, params }: Props) {
  const { lang: l } = await params;
  if (!isLang(l)) notFound();
  const lang = l as Lang;
  const t = dict(lang);
  return (
    <html lang={lang} className={`${inter.variable} ${ovo.variable}`}>
      <body>
        {/* Alleen iPhone/iPad: voorkom dat Safari vanzelf inzoomt (en ingezoomd blijft) bij invulvelden. Zelf zoomen met twee vingers blijft werken. */}
        <script dangerouslySetInnerHTML={{ __html: "if(/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)){var m=document.querySelector('meta[name=viewport]');if(m)m.setAttribute('content','width=device-width, initial-scale=1, maximum-scale=1')}" }} />
        <a className="skip" href="#main">{t.skip}</a>
        <JsonLd data={[personLd(), organizationLd(), websiteLd()]} />
        <LangProvider lang={lang}>
          <CartProvider>
            <Header menu={menuFor(lang)} />
            <LangBanner />
            <main id="main">{children}</main>
            <Footer lang={lang} />
          </CartProvider>
          <Consent />
        </LangProvider>
      </body>
    </html>
  );
}
