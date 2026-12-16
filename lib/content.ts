import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { marked } from 'marked';
import { imageSize } from 'image-size';

const root = path.join(process.cwd(), 'content');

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
};

export type Img = { src: string; alt: string; width: number; height: number };

// Leest de afmetingen van een foto, zodat schilderijen niet bijgesneden hoeven te worden.
function dims(src: string): { width: number; height: number } {
  try {
    const d = imageSize(fs.readFileSync(path.join(process.cwd(), 'public', src)));
    const rotated = d.orientation && d.orientation >= 5;
    return { width: (rotated ? d.height : d.width) || 1600, height: (rotated ? d.width : d.height) || 2000 };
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

let artworksCache: Artwork[] | null = null;
export function getArtworks(): Artwork[] {
  if (artworksCache) return artworksCache;
  artworksCache = readDir('artworks')
    .map(({ handle, data, content }) => ({
      handle,
      title: data.title,
      price: Number(data.price),
      status: data.status === 'sold' ? 'sold' : 'available',
      size: data.size || '',
      medium: data.medium || '',
      surface: data.surface || '',
      frame: data.frame || '',
      year: String(data.year || ''),
      type: data.type || 'Painting',
      sku: data.sku || '',
      collections: data.collections || [],
      featured: !!data.featured,
      tags: data.tags || [],
      seoTitle: data.seoTitle || '',
      seoDescription: data.seoDescription || '',
      added: data.added ? String(data.added) : '',
      images: (data.images || []).map((i: { src: string; alt: string }) => ({ ...i, ...dims(i.src) })),
      html: toHtml(content),
      text: toText(content),
    }) as Artwork)
    // Nieuwste eerst; beschikbare werken voor verkochte werken
    .sort((a, b) => (a.status === b.status ? (b.added || '').localeCompare(a.added || '') : a.status === 'available' ? -1 : 1));
  return artworksCache;
}

export const getArtwork = (handle: string) => getArtworks().find((a) => a.handle === handle);

export function getCollections(): Collection[] {
  return JSON.parse(fs.readFileSync(path.join(root, 'collections.json'), 'utf8'));
}
export const getCollection = (handle: string) => getCollections().find((c) => c.handle === handle);
export const artworksIn = (handle: string) => getArtworks().filter((a) => a.collections.includes(handle));

function docs(dir: string): Doc[] {
  return readDir(dir).map(({ handle, data, content }) => ({ handle, title: data.title, data, html: toHtml(content), text: toText(content) }));
}
export const getPages = () => docs('pages');
export const getPage = (h: string) => getPages().find((p) => p.handle === h);
export const getPolicies = () => docs('policies');
export const getPolicy = (h: string) => getPolicies().find((p) => p.handle === h);
export const getNews = () => docs('news').sort((a, b) => String(b.data.date).localeCompare(String(a.data.date)));
export const getArticle = (h: string) => getNews().find((p) => p.handle === h);

export type Faq = { q: string; a: string }[];
export function getFaq(): Faq {
  return JSON.parse(fs.readFileSync(path.join(root, 'faq.json'), 'utf8'));
}

export const excerpt = (s: string, n = 155) => (s.length <= n ? s : s.slice(0, s.lastIndexOf(' ', n)) + '…');
