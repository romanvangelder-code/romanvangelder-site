// Meertaligheid: Engels staat zonder voorvoegsel op de site (www.romanvangelder.com/...),
// Nederlands, Duits en Frans onder /nl, /de en /fr. Vertaalde teksten van de site zelf staan in
// lib/i18n/<taal>.ts, vertaalde inhoud (schilderijen, pagina's) in content/translations/<taal>/.
import en from './en';
import nl from './nl';
import de from './de';
import fr from './fr';

export const locales = ['en', 'nl', 'de', 'fr'] as const;
export type Lang = (typeof locales)[number];
export const defaultLang: Lang = 'en';
export const isLang = (v: string): v is Lang => (locales as readonly string[]).includes(v);

export type Dict = typeof en;
const dicts: Record<Lang, Dict> = { en, nl, de, fr };
export const dict = (lang: Lang): Dict => dicts[lang] || en;

// Naam van elke taal in die taal zelf (voor de taalkiezer).
export const langNames: Record<Lang, string> = { en: 'English', nl: 'Nederlands', de: 'Deutsch', fr: 'Français' };
// Taalcodes voor Google (hreflang) en Open Graph.
export const hreflang: Record<Lang, string> = { en: 'en', nl: 'nl', de: 'de', fr: 'fr' };
export const ogLocale: Record<Lang, string> = { en: 'en_GB', nl: 'nl_NL', de: 'de_DE', fr: 'fr_FR' };
export const dateLocale: Record<Lang, string> = { en: 'en-GB', nl: 'nl-NL', de: 'de-DE', fr: 'fr-FR' };

// Zet een pad (zoals /products/inner-chaos) om naar het adres in de gekozen taal.
export function href(lang: Lang, path: string): string {
  if (lang === defaultLang || /^(https?:|mailto:|#)/.test(path)) return path;
  return path === '/' ? `/${lang}` : `/${lang}${path}`;
}

// Haalt het taalvoorvoegsel van een pad af: /nl/products/x -> { lang: 'nl', path: '/products/x' }.
export function splitPath(pathname: string): { lang: Lang; path: string } {
  const m = pathname.match(/^\/(nl|de|fr|en)(?=\/|$)(.*)$/);
  if (!m) return { lang: defaultLang, path: pathname || '/' };
  return { lang: m[1] as Lang, path: m[2] || '/' };
}

// Talen waarin het nieuws (blog) bestaat. Vertalingen staan in content/translations/<taal>/news/.
export const newsLangs: readonly Lang[] = ['en', 'nl'];

// Pagina's die (nog) niet in elke taal bestaan. Links ernaartoe gaan in die talen naar de Engelse versie.
export const englishOnly = (path: string, lang?: Lang) =>
  (path.startsWith('/blogs/') && !(lang && newsLangs.includes(lang))) ||
  path === '/policies/terms-of-service' ||
  path === '/policies/privacy-policy';

export const localHref = (lang: Lang, path: string) => (englishOnly(path, lang) ? path : href(lang, path));

// Metadata voor Google: canonieke URL + alle taalversies (hreflang) van een pagina.
export function alternates(lang: Lang, path: string, langs: readonly Lang[] = locales) {
  const languages: Record<string, string> = {};
  for (const l of langs) languages[hreflang[l]] = href(l, path);
  languages['x-default'] = path;
  return { canonical: href(lang, path), languages };
}

export const fmtDate = (lang: Lang, d: string) =>
  new Date(d).toLocaleDateString(dateLocale[lang], { day: 'numeric', month: 'long', year: 'numeric' });

export const formatPriceIn = (lang: Lang, n: number) =>
  n.toLocaleString(dateLocale[lang], { style: 'currency', currency: 'EUR', minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });

// Vertaalt vaste kenmerken van een schilderij (techniek, ondergrond, lijst) via een woordenlijst.
export function term(lang: Lang, value: string): string {
  if (lang === 'en' || !value) return value;
  const t = dicts[lang].terms as Record<string, string>;
  return t[value.trim().toLowerCase()] ?? value;
}
