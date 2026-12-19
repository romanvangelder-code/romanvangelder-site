// Zet een nieuw schilderij klaar voor de site: foto's verkleinen en het tekstbestand aanmaken.
//
// Gebruik:
//   node scripts/add-artwork.mjs <gegevens.json> <foto1> [foto2 ...]
//
// <gegevens.json> bevat de velden van een kunstwerk (zie content/_template/nieuw-kunstwerk.md),
// plus "slug" (het webadres), "description" (de tekst onder de ---) en per foto een "alts"-lijst.
// Foto 1 wordt de hoofdfoto. JPG, PNG, WEBP en TIFF werken; HEIC eerst omzetten
// (op een Mac: sips -s format jpeg IMG_1234.HEIC --out IMG_1234.jpg).
//
// Het script overschrijft nooit een bestaand werk. Daarna: npm run check.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const [dataFile, ...photos] = process.argv.slice(2);
if (!dataFile || !photos.length) {
  console.error('Gebruik: node scripts/add-artwork.mjs <gegevens.json> <foto1> [foto2 ...]');
  process.exit(1);
}
const d = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
const slug = d.slug;
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug || '')) throw new Error(`slug "${slug}" mag alleen kleine letters, cijfers en streepjes bevatten`);

const mdPath = path.join('content/artworks', `${slug}.md`);
const imgDir = path.join('public/images/artworks', slug);
if (fs.existsSync(mdPath) || fs.existsSync(imgDir)) throw new Error(`${slug} bestaat al; kies een andere slug of pas het bestaande werk aan`);
for (const p of photos) if (!fs.existsSync(p)) throw new Error(`foto niet gevonden: ${p}`);

// Foto's: max. 2000 px aan de langste kant, JPG, kleurprofiel sRGB, zonder GPS/EXIF-gegevens.
fs.mkdirSync(imgDir, { recursive: true });
const images = [];
for (const [i, p] of photos.entries()) {
  const out = path.join(imgDir, `${i + 1}.jpg`);
  await sharp(p).rotate().resize({ width: 2000, height: 2000, fit: 'inside', withoutEnlargement: true })
    .toColorspace('srgb').jpeg({ quality: 84, mozjpeg: true }).toFile(out);
  const kb = Math.round(fs.statSync(out).size / 1024);
  console.log(`✓ ${out} (${kb} kB)`);
  images.push({ src: `/images/artworks/${slug}/${i + 1}.jpg`, alt: d.alts?.[i] || `${d.title} by Roman van Gelder` });
}

const q = (v) => JSON.stringify(v ?? '');
const fields = {
  title: q(d.title), price: d.price, status: q(d.status || 'available'), size: q(d.size), medium: q(d.medium),
  surface: q(d.surface), frame: q(d.frame), year: q(d.year), type: q(d.type), sku: q(d.sku),
  collections: JSON.stringify(d.collections || []), featured: Boolean(d.featured), tags: JSON.stringify(d.tags || []),
  seoTitle: q(d.seoTitle), seoDescription: q(d.seoDescription), added: q(d.added || new Date().toISOString().slice(0, 19)),
};
const md = ['---', ...Object.entries(fields).map(([k, v]) => `${k}: ${v}`), 'images:',
  ...images.flatMap((im) => [`  - src: ${q(im.src)}`, `    alt: ${q(im.alt)}`]), '---', (d.description || '').trim(), ''].join('\n');
fs.writeFileSync(mdPath, md);
console.log(`✓ ${mdPath}\nControleer nu met: npm run check`);
