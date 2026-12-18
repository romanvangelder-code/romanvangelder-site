'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { dict, href, isLang, splitPath, englishOnly, type Lang } from '@/lib/i18n';
import { useLang } from './Lang';

// Toont een kleine melding als de browser van de bezoeker in het Nederlands, Duits of Frans staat
// en de bezoeker een andere taalversie bekijkt. Er wordt nooit automatisch doorgestuurd (beter voor Google).
export default function LangBanner() {
  const { lang } = useLang();
  const { path } = splitPath(usePathname());
  const [suggest, setSuggest] = useState<Lang | null>(null);
  useEffect(() => {
    if (/(^|;\s*)rvg-lang=/.test(document.cookie) || sessionStorage.getItem('rvg-lang-banner')) return;
    const pref = (navigator.languages || [navigator.language]).map((l) => l.slice(0, 2).toLowerCase()).find(isLang);
    if (pref && pref !== lang) setSuggest(pref);
  }, [lang]);
  if (!suggest) return null;
  const t = dict(suggest).langBanner;
  const target = englishOnly(path, suggest) && suggest !== 'en' ? href(suggest, '/') : href(suggest, path);
  const dismiss = () => { sessionStorage.setItem('rvg-lang-banner', '1'); setSuggest(null); };
  return (
    <div className="lang-banner" lang={suggest} role="region" aria-label={t.text}>
      <div className="wrap">
        <p className="lang-banner-msg">
          {t.text}{' '}
          <a href={target} onClick={() => { document.cookie = `rvg-lang=${suggest}; path=/; max-age=31536000; samesite=lax`; }}>{t.go}</a>
        </p>
        <button className="icon-btn" aria-label={t.close} onClick={dismiss}>✕</button>
      </div>
    </div>
  );
}
