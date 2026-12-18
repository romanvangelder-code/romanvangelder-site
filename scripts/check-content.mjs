// Controleert alle kunstwerk-bestanden op fouten. Gebruik: npm run check
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';

const dir = 'content/artworks';
const collections = JSON.parse(fs.readFileSync('content/collections.json', 'utf8')).map((c) => c.handle);
let errors = 0;
const err = (f, m) => { console.log(`✗ ${f}: ${m}`); errors++; };
for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.md'))) {
  const { data } = matter(fs.readFileSync(path.join(dir, f), 'utf8'));
  if (!/^[a-z0-9-]+\.md$/.test(f)) err(f, 'bestandsnaam mag alleen kleine letters, cijfers en streepjes bevatten');
  if (!data.title) err(f, 'title ontbreekt');
  if (typeof data.price !== 'number' || data.price <= 0) err(f, 'price moet een getal zijn, bijv. 450');
  if (!['available', 'sold'].includes(data.status)) err(f, 'status moet "available" of "sold" zijn');
  if (!Array.isArray(data.images) || !data.images.length) err(f, 'minstens één foto nodig');
  for (const im of data.images || []) {
    if (!fs.existsSync(path.join('public', im.src))) err(f, `foto bestaat niet: public${im.src}`);
    if (!im.alt) err(f, `alt-tekst ontbreekt bij ${im.src}`);
  }
  for (const c of data.collections || []) if (!collections.includes(c)) err(f, `onbekende collectie: ${c}`);
  if (data.seoDescription && data.seoDescription.length > 165) err(f, 'seoDescription is langer dan 165 tekens');
}
// Vertalingen (content/translations/<taal>/artworks). Een ontbrekende vertaling is geen fout:
// het werk staat dan alleen in het Engels in Google, en op /nl, /de en /fr met Engelse tekst.
const missing = [];
for (const lang of ['nl', 'de', 'fr']) {
  const tdir = path.join('content/translations', lang, 'artworks');
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.md'))) {
    const tf = path.join(tdir, f);
    if (!fs.existsSync(tf)) { missing.push(`${lang}/${f}`); continue; }
    const { data } = matter(fs.readFileSync(tf, 'utf8'));
    if (data.seoDescription && data.seoDescription.length > 175) err(`${lang}/${f}`, 'seoDescription is langer dan 175 tekens');
  }
  for (const f of fs.existsSync(tdir) ? fs.readdirSync(tdir) : []) if (!fs.existsSync(path.join(dir, f))) err(`${lang}/${f}`, 'vertaling zonder Engels origineel (bestandsnaam klopt niet)');
}
if (missing.length) console.log(`ℹ Nog niet vertaald (vraag Claude om dit te doen): ${missing.join(', ')}`);
console.log(errors ? `\n${errors} probleem/problemen gevonden.` : '✓ Alle kunstwerken zijn in orde.');
process.exit(errors ? 1 : 0);
