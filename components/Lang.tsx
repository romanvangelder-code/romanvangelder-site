'use client';
import { createContext, useContext } from 'react';
import { dict, href, localHref, type Lang } from '@/lib/i18n';

const LangContext = createContext<Lang>('en');

export function LangProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>;
}

// In client-componenten: const { lang, t, to } = useLang();  to('/products/x') geeft het adres in de huidige taal.
export function useLang() {
  const lang = useContext(LangContext);
  return { lang, t: dict(lang), to: (p: string) => localHref(lang, p), href: (p: string) => href(lang, p) };
}
