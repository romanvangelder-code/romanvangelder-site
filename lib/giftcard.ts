import { PDFDocument, StandardFonts, rgb, type PDFFont } from 'pdf-lib';
import type { Lang } from './i18n';

// Cadeaubon: vaste bedragen of een eigen bedrag, digitaal (PDF per e-mail) of op papier (alleen binnen Nederland).
export const giftAmounts = [100, 250, 450];
export const giftMin = 50;
export const giftMax = 5000;
export const giftPostPrice = 5.45;
export const giftValidYears = 2;

export type GiftMeta = {
  type: 'giftcard';
  ref: string;
  code: string;
  amount: number;
  delivery: 'digital' | 'post';
  to: string;
  from: string;
  message: string;
  name: string;
  email: string;
  lang: Lang;
  validUntil: string; // YYYY-MM-DD
  address?: string;
  postalCode?: string;
  city?: string;
  notified?: boolean;
};

export const isGift = (m: unknown): m is GiftMeta => !!m && (m as GiftMeta).type === 'giftcard';

// Code zonder verwarrende tekens (geen 0/O, 1/I).
export function makeCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  const s = Array.from(bytes, (b) => chars[b % chars.length]).join('');
  return `RVG-${s.slice(0, 4)}-${s.slice(4)}`;
}

export function validUntil(from = new Date()) {
  const d = new Date(from);
  d.setFullYear(d.getFullYear() + giftValidYears);
  return d.toISOString().slice(0, 10);
}

const txt: Record<Lang, { kicker: string; title: [string, string]; to: string; from: string; code: string; valid: string; use: string }> = {
  en: { kicker: 'GIFT CARD', title: ['A painting,', 'made just for you'], to: 'FOR', from: 'FROM', code: 'Code', valid: 'Valid until', use: 'Redeem for a commissioned painting or a work from the collection at romanvangelder.com' },
  nl: { kicker: 'CADEAUBON', title: ['Een schilderij,', 'speciaal voor jou'], to: 'VOOR', from: 'VAN', code: 'Code', valid: 'Geldig tot', use: 'Te besteden aan een schilderij in opdracht of een werk uit de collectie op romanvangelder.com' },
  de: { kicker: 'GUTSCHEIN', title: ['Ein Gemälde,', 'nur für dich'], to: 'FÜR', from: 'VON', code: 'Code', valid: 'Gültig bis', use: 'Einlösbar für ein Auftragsgemälde oder ein Werk aus der Kollektion auf romanvangelder.com' },
  fr: { kicker: 'CARTE CADEAU', title: ['Un tableau,', 'rien que pour toi'], to: 'POUR', from: 'DE', code: 'Code', valid: 'Valable jusqu’au', use: 'À utiliser pour un tableau sur commande ou une œuvre de la collection sur romanvangelder.com' },
};

const fmtDate = (lang: Lang, d: string) => new Date(d).toLocaleDateString({ en: 'en-GB', nl: 'nl-NL', de: 'de-DE', fr: 'fr-FR' }[lang], { day: 'numeric', month: 'long', year: 'numeric' });

// Tekens die de standaardlettertypen van PDF niet kennen, vervangen we zodat het maken van de PDF nooit mislukt.
function safe(font: PDFFont, s: string) {
  return Array.from(s.normalize('NFC'))
    .map((ch) => { try { font.encodeText(ch); return ch; } catch { const b = ch.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); try { font.encodeText(b); return b; } catch { return ''; } } })
    .join('');
}

function wrap(font: PDFFont, size: number, text: string, width: number) {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (font.widthOfTextAtSize(next, size) > width && line) { lines.push(line); line = w; } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

// A5 liggend: links een schilderij, rechts de tekst in een dunne lijst.
export async function giftCardPdf(m: GiftMeta, base: string): Promise<Uint8Array> {
  const t = txt[m.lang] || txt.en;
  const doc = await PDFDocument.create();
  doc.setTitle(`${t.kicker} ${m.code}`);
  doc.setAuthor('Roman van Gelder Fine Art');
  const W = 595.28, H = 419.53; // A5 liggend in punten
  const page = doc.addPage([W, H]);
  const accent = rgb(0x7f / 255, 0x71 / 255, 0x5c / 255);
  const soft = rgb(0.42, 0.42, 0.42);
  const serif = await doc.embedFont(StandardFonts.TimesRoman);
  const serifI = await doc.embedFont(StandardFonts.TimesRomanItalic);
  const sans = await doc.embedFont(StandardFonts.Helvetica);

  page.drawRectangle({ x: 0, y: 0, width: W, height: H, color: rgb(1, 0.992, 0.976) });
  const artW = W * 0.42;
  const load = async (path: string) => { try { const r = await fetch(base + path); return r.ok ? new Uint8Array(await r.arrayBuffer()) : null; } catch { return null; } };
  const art = await load('/images/artworks/tangerine-dream/1.jpg');
  if (art) {
    const img = await doc.embedJpg(art);
    const scale = Math.max(artW / img.width, H / img.height);
    const w = img.width * scale, h = img.height * scale;
    page.drawImage(img, { x: (artW - w) / 2, y: (H - h) / 2, width: w, height: h });
    page.drawRectangle({ x: artW, y: 0, width: W - artW, height: H, color: rgb(1, 0.992, 0.976) });
  } else {
    page.drawRectangle({ x: 0, y: 0, width: artW, height: H, color: rgb(0.953, 0.937, 0.91) });
  }
  const bx = artW + 10, by = 10, bw = W - artW - 20, bh = H - 20;
  page.drawRectangle({ x: bx, y: by, width: bw, height: bh, borderColor: accent, borderWidth: 0.8 });
  const cx = bx + bw / 2;
  const center = (s: string, y: number, font: PDFFont, size: number, color = accent) => {
    const v = safe(font, s);
    page.drawText(v, { x: cx - font.widthOfTextAtSize(v, size) / 2, y, size, font, color });
  };
  let y = H - 40;
  const logo = await load('/images/site/logo.png');
  if (logo) {
    const img = await doc.embedPng(logo);
    const w = 70, h = (img.height / img.width) * w;
    page.drawImage(img, { x: cx - w / 2, y: y - h, width: w, height: h });
    y -= h + 16;
  }
  // Spatiëring zoals op de site: losse letters met ruimte ertussen
  center(t.kicker.split('').join(' '), y, sans, 8.5); y -= 30;
  center(t.title[0], y, serif, 21); y -= 24;
  center(t.title[1], y, serif, 21); y -= 46;
  center(`€ ${m.amount.toLocaleString('nl-NL')}`, y, serif, 36, rgb(0, 0, 0)); y -= 32;
  const lx = bx + 30, lw = bw - 60;
  for (const [label, value] of [[t.to, m.to], [t.from, m.from]] as const) {
    page.drawText(label, { x: lx, y, size: 7.5, font: sans, color: soft });
    page.drawText(safe(serif, value || '-'), { x: lx + 42, y: y - 1, size: 13, font: serif, color: rgb(0, 0, 0) });
    page.drawLine({ start: { x: lx, y: y - 7 }, end: { x: lx + lw, y: y - 7 }, thickness: 0.5, color: rgb(0.87, 0.87, 0.87) });
    y -= 24;
  }
  if (m.message) {
    y -= 4;
    for (const line of wrap(serifI, 10.5, `“${safe(serifI, m.message)}”`, lw).slice(0, 4)) { center(line, y, serifI, 10.5, rgb(0.2, 0.2, 0.2)); y -= 14; }
  }
  const use = wrap(sans, 6.5, safe(sans, t.use), lw);
  let fy = by + 16 + use.length * 9;
  for (const line of use) { center(line, fy, sans, 6.5, soft); fy -= 9; }
  page.drawText(`${t.code} ${m.code}`, { x: lx, y: by + 12, size: 7.5, font: sans, color: soft });
  const v = safe(sans, `${t.valid} ${fmtDate(m.lang, m.validUntil)}`);
  page.drawText(v, { x: lx + lw - sans.widthOfTextAtSize(v, 7.5), y: by + 12, size: 7.5, font: sans, color: soft });
  return doc.save();
}
