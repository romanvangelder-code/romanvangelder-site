'use client';
import Script from 'next/script';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { site } from '@/lib/site';

// Laadt Google Analytics / Google Ads alleen na toestemming van de bezoeker.
export default function Consent() {
  const [choice, setChoice] = useState<'yes' | 'no' | null | undefined>(undefined);
  useEffect(() => {
    setChoice((localStorage.getItem('rvg-consent') as 'yes' | 'no' | null) ?? null);
  }, []);
  const decide = (c: 'yes' | 'no') => { localStorage.setItem('rvg-consent', c); setChoice(c); };
  return (
    <>
      {choice === 'yes' && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${site.googleAnalyticsId}`} strategy="afterInteractive" />
          <Script id="gtag" strategy="afterInteractive">{`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            window.gtag = gtag;
            gtag('js', new Date());
            gtag('config', '${site.googleAnalyticsId}');
            gtag('config', '${site.googleAdsId}');
          `}</Script>
        </>
      )}
      {choice === null && (
        <div className="consent" role="dialog" aria-label="Cookies">
          I use cookies to see how visitors find my art and to improve my ads. Is that okay? See the <Link href="/policies/privacy-policy">privacy policy</Link>.
          <div className="actions">
            <button className="btn" onClick={() => decide('yes')}>Accept</button>
            <button className="btn btn-outline" onClick={() => decide('no')}>Decline</button>
          </div>
        </div>
      )}
    </>
  );
}
