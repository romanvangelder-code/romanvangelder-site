'use client';
import Script from 'next/script';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { site } from '@/lib/site';
import { useLang } from './Lang';

// Laadt Google Analytics / Google Ads alleen na toestemming van de bezoeker.
export default function Consent() {
  const { t } = useLang();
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
          {t.consent.text}<Link href="/policies/privacy-policy">{t.consent.link}</Link>.
          <div className="actions">
            <button className="btn" onClick={() => decide('yes')}>{t.consent.accept}</button>
            <button className="btn btn-outline" onClick={() => decide('no')}>{t.consent.decline}</button>
          </div>
        </div>
      )}
    </>
  );
}
