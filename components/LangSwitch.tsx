'use client';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { locales, langNames, href, splitPath, englishOnly } from '@/lib/i18n';
import { useLang } from './Lang';

// Taalkiezer in de header. Gaat naar dezelfde pagina in de andere taal (of de homepage als die pagina alleen Engels is).
export default function LangSwitch() {
  const { lang, t } = useLang();
  const { path } = splitPath(usePathname());
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('click', close);
    return () => document.removeEventListener('click', close);
  }, [open]);
  const target = (l: (typeof locales)[number]) => (englishOnly(path, l) && l !== 'en' ? href(l, '/') : href(l, path));
  const remember = (l: string) => { document.cookie = `rvg-lang=${l}; path=/; max-age=31536000; samesite=lax`; };
  return (
    <div className="lang-switch" ref={ref}>
      <button className="icon-btn lang-btn" aria-label={t.menu.language} aria-expanded={open} onClick={() => setOpen(!open)}>
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z" /></svg>
        <span>{lang.toUpperCase()}</span>
      </button>
      {open && (
        <ul className="lang-menu">
          {locales.map((l) => (
            <li key={l}>
              <a href={target(l)} hrefLang={l} lang={l} aria-current={l === lang ? 'true' : undefined} onClick={() => remember(l)}>{langNames[l]}</a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
