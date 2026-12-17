import type { Metadata } from 'next';
import { Inter, Ovo } from 'next/font/google';
import './globals.css';
import { site } from '@/lib/site';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { CartProvider } from '@/components/Cart';
import Consent from '@/components/Consent';
import JsonLd from '@/components/JsonLd';
import { personLd, organizationLd, websiteLd } from '@/lib/schema';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const ovo = Ovo({ subsets: ['latin'], weight: '400', variable: '--font-ovo', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: '%s' },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.artist, url: site.url }],
  creator: site.artist,
  icons: { icon: '/images/site/favicon.png', apple: '/images/site/favicon.png' },
  verification: { google: site.googleSiteVerification },
  openGraph: { type: 'website', siteName: site.name, locale: 'en_GB', images: ['/images/site/hero.jpg'] },
  twitter: { card: 'summary_large_image' },
  alternates: { canonical: '/' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${ovo.variable}`}>
      <body>
        {/* Alleen iPhone/iPad: voorkom dat Safari vanzelf inzoomt (en ingezoomd blijft) bij invulvelden. Zelf zoomen met twee vingers blijft werken. */}
        <script dangerouslySetInnerHTML={{ __html: "if(/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)){var m=document.querySelector('meta[name=viewport]');if(m)m.setAttribute('content','width=device-width, initial-scale=1, maximum-scale=1')}" }} />
        <a className="skip" href="#main">Skip to content</a>
        <JsonLd data={[personLd(), organizationLd(), websiteLd()]} />
        <CartProvider>
          <Header />
          <main id="main">{children}</main>
          <Footer />
        </CartProvider>
        <Consent />
      </body>
    </html>
  );
}
