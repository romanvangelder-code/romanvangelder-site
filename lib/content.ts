import fs from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import matter from 'gray-matter';
import { marked } from 'marked';
import { imageSize } from 'image-size';
import { type Lang, term } from './i18n';

const root = path.join(process.cwd(), 'content');
// Vertalingen: content/translations/<taal>/... (zelfde bestandsnamen als het Engelse origineel).
const tr = (lang: Lang, dir: string) => path.join('translations', lang, dir);

export type Artwork = {
  handle: string;
  title: string;
  price: number;
  status: 'available' | 'sold';
  size: string;
  medium: string;
  surface: string;
  frame: string;
  year: string;
  type: string;
  sku: string;
  collections: string[];
  featured: boolean;
  tags: string[];
  seoTitle: string;
  seoDescription: string;
  added: string;
  images: Img[];
  html: string;
  text: string;
  translated: boolean;
};

export type Img = { src: string; alt: string; width: number; height: number };

// Leest de afmetingen van een foto, zodat schilderijen niet bijgesneden hoeven te worden.
// Geeft ook een korte vingerafdruk van de inhoud terug (?v=...): het beheerscherm hernoemt foto's
// bij het verslepen, en zo toont een cache nooit een oude foto onder hetzelfde adres.
function dims(src: string): { width: number; height: number; v?: string } {
  try {
    const buf = fs.readFileSync(path.join(process.cwd(), 'public', src));
    const d = imageSize(buf);
    const rotated = d.orientation && d.orientation >= 5;
    const v = createHash('md5').update(buf).digest('hex').slice(0, 8);
    return { width: (rotated ? d.height : d.width) || 1600, height: (rotated ? d.width : d.height) || 2000, v };
  } catch {
    return { width: 1600, height: 2000 };
  }
}

export type Collection = {
  handle: string;
  title: string;
  seoTitle: string | null;
  seoDescription: string | null;
  image: string;
  description: string;
};

export type Doc = { handle: string; title: string; html: string; text: string; data: Record<string, any> };

const toHtml = (md: string) => marked.parse(md, { async: false }) as string;
const toText = (md: string) =>
  md.replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[#*_>`]/g, '').replace(/\s+/g, ' ').trim();

function readDir(dir: string) {
  const full = path.join(root, dir);
  if (!fs.existsSync(full)) return [];
  return fs
    .readdirSync(full)
    .filter((f) => f.endsWith('.md'))
    .map((f) => {
      const { data, content } = matter(fs.readFileSync(path.join(full, f), 'utf8'));
      return { handle: f.replace(/\.md$/, ''), data, content };
    });
}

// Alt-tekst van een vertaalde foto: 'alt' in het vertaalbestand is de beschrijving van foto 1; de andere foto's krijgen ', foto 2' enz.
// (Per foto een eigen tekst kan ook, met een lijst 'alts'.)
const photoWord: Record<Lang, string> = { en: 'photo', nl: 'foto', de: 'Foto', fr: 'photo' };
function altFor(td: Record<string, any>, n: number, lang: Lang): string | undefined {
  if (td.alts?.[n]) return td.alts[n];
  if (!td.alt) return undefined;
  return n === 0 ? td.alt : `${td.alt}, ${photoWord[lang]} ${n + 1}`;
}

const artworksCache: Partial<Record<Lang, Artwork[]>> = {};
export function getArtworks(lang: Lang = 'en'): Artwork[] {
  if (artworksCache[lang]) return artworksCache[lang]!;
  const translated = lang === 'en' ? {} : Object.fromEntries(readDir(tr(lang, 'artworks')).map((t) => [t.handle, t]));
  const list = readDir('artworks')
    .map(({ handle, data, content }) => {
      const t = translated[handle];
      const td = t?.data || {};
      const body = t?.content?.trim() ? t.content : content;
      return {
        handle,
        title: data.title,
        price: Number(data.price),
        status: data.status === 'sold' ? 'sold' : 'available',
        size: data.size || '',
        medium: term(lang, data.medium || ''),
        surface: term(lang, data.surface || ''),
        frame: term(lang, data.frame || ''),
        year: String(data.year || ''),
        type: term(lang, data.type || 'Painting'),
        sku: data.sku || '',
        collections: data.collections || [],
        featured: !!data.featured,
        tags: data.tags || [],
        seoTitle: td.seoTitle || (lang === 'en' ? data.seoTitle || '' : ''),
        seoDescription: td.seoDescription || (lang === 'en' ? data.seoDescription || '' : ''),
        added: data.added instanceof Date ? data.added.toISOString().slice(0, 19) : data.added ? String(data.added) : '',
        images: (data.images || []).map((i: { src: string; alt: string }, n: number) => {
          const { v, ...size } = dims(i.src);
          return { ...i, src: v ? `${i.src}?v=${v}` : i.src, alt: altFor(td, n, lang) || i.alt, ...size };
        }),
        html: toHtml(body),
        text: toText(body),
        translated: lang === 'en' || !!t,
      } as Artwork;
    })
    // Nieuwste eerst; beschikbare werken voor verkochte werken
    .sort((a, b) => (a.status === b.status ? (b.added || '').localeCompare(a.added || '') : a.status === 'available' ? -1 : 1));
  artworksCache[lang] = list;
  return list;
}

export const getArtwork = (handle: string, lang: Lang = 'en') => getArtworks(lang).find((a) => a.handle === handle);

export function getCollections(lang: Lang = 'en'): Collection[] {
  const list: Collection[] = JSON.parse(fs.readFileSync(path.join(root, 'collections.json'), 'utf8'));
  if (lang === 'en') return list;
  const f = path.join(root, tr(lang, 'collections.json'));
  const t: Record<string, Partial<Collection>> = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {};
  return list.map((c) => ({ ...c, ...(t[c.handle] || {}) }));
}
export const getCollection = (handle: string, lang: Lang = 'en') => getCollections(lang).find((c) => c.handle === handle);
export const artworksIn = (handle: string, lang: Lang = 'en') => getArtworks(lang).filter((a) => a.collections.includes(handle));

function docs(dir: string, lang: Lang = 'en', onlyTranslated = false): Doc[] {
  const translated = lang === 'en' ? {} : Object.fromEntries(readDir(tr(lang, dir)).map((t) => [t.handle, t]));
  return readDir(dir)
    .filter(({ handle }) => !onlyTranslated || lang === 'en' || translated[handle])
    .map(({ handle, data, content }) => {
      const t = translated[handle];
      const d = t ? { ...data, ...t.data } : data;
      const body = t ? t.content : content;
      return { handle, title: d.title, data: d, html: toHtml(body), text: toText(body) };
    });
}
export const getPages = (lang: Lang = 'en') => docs('pages', lang);
export const getPage = (h: string, lang: Lang = 'en') => getPages(lang).find((p) => p.handle === h);
// In andere talen alleen de vertaalde voorwaarden; de rest blijft Engels (zie englishOnly in lib/i18n).
export const getPolicies = (lang: Lang = 'en') => docs('policies', lang, true);
export const getPolicy = (h: string, lang: Lang = 'en') => getPolicies(lang).find((p) => p.handle === h);
// Nieuws: in andere talen alleen de vertaalde artikelen (content/translations/<taal>/news/).
export const getNews = (lang: Lang = 'en') =>
  docs('news', lang, true).sort((a, b) => String(b.data.date).localeCompare(String(a.data.date)));
export const getArticle = (h: string, lang: Lang = 'en') => getNews(lang).find((p) => p.handle === h);

export type Faq = { q: string; a: string }[];
export function getFaq(lang: Lang = 'en'): Faq {
  const f = path.join(root, lang === 'en' ? 'faq.json' : tr(lang, 'faq.json'));
  return JSON.parse(fs.readFileSync(fs.existsSync(f) ? f : path.join(root, 'faq.json'), 'utf8'));
}

export const excerpt = (s: string, n = 155) => (s.length <= n ? s : s.slice(0, s.lastIndexOf(' ', n)) + '…');

// Bannerfoto bovenaan een pagina (content/heroes.json). Sleutel: 'collections/<handle>', 'pages/<handle>' of 'news'.
export type Hero = { src: string; alt: string };
type HeroEntry = { src: string; alt: Partial<Record<Lang, string>> };
export function getHero(key: string, lang: Lang = 'en'): Hero {
  const all: Record<string, HeroEntry> = JSON.parse(fs.readFileSync(path.join(root, 'heroes.json'), 'utf8'));
  const h = all[key] || all.default;
  return { src: h.src, alt: h.alt[lang] || h.alt.en || '' };
}
