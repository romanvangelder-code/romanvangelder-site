// Beheerscherm op /keystatic: alle schilderijen in één overzicht, prijs/status/foto's aanpassen.
// Keystatic bewaart wijzigingen als commit in GitHub (dezelfde bestanden in content/artworks),
// waarna Vercel de site binnen ongeveer een minuut opnieuw publiceert.
import { config, collection, fields } from '@keystatic/core';
import collectionsJson from './content/collections.json';

const isLocal = process.env.NODE_ENV === 'development' && !process.env.KEYSTATIC_GITHUB_CLIENT_ID;

export default config({
  storage: isLocal
    ? { kind: 'local' }
    : { kind: 'github', repo: { owner: 'romanvangelder-code', name: 'romanvangelder-site' } },
  ui: {
    brand: { name: 'Roman van Gelder Fine Art' },
    navigation: { Webshop: ['artworks'] },
  },
  collections: {
    artworks: collection({
      label: 'Schilderijen',
      path: 'content/artworks/*',
      slugField: 'title',
      format: { contentField: 'body' },
      entryLayout: 'form',
      columns: ['title', 'price', 'status'],
      schema: {
        title: fields.slug({
          name: { label: 'Titel' },
          slug: {
            label: 'Webadres',
            description: 'Wordt www.romanvangelder.com/products/<webadres>. Verander dit niet meer nadat het werk online staat.',
          },
        }),
        price: fields.number({ label: 'Prijs (€)', validation: { isRequired: true, min: 1 }, step: 5 }),
        status: fields.select({
          label: 'Status',
          options: [
            { label: 'Te koop', value: 'available' },
            { label: 'Verkocht', value: 'sold' },
          ],
          defaultValue: 'available',
        }),
        featured: fields.checkbox({ label: 'Op de homepage tonen' }),
        images: fields.array(
          fields.object({
            src: fields.image({
              label: 'Foto',
              directory: 'public/images/artworks',
              publicPath: '/images/artworks/',
              validation: { isRequired: true },
            }),
            alt: fields.text({
              label: 'Alt-tekst',
              description: 'Korte beschrijving van de foto, voor Google Afbeeldingen en schermlezers.',
              validation: { length: { min: 1 } },
            }),
          }),
          {
            label: "Foto's",
            description: 'De eerste foto is de hoofdfoto. Versleep om de volgorde te veranderen.',
            itemLabel: (p) => p.fields.alt.value || 'Foto',
            validation: { length: { min: 1 } },
          }
        ),
        size: fields.text({ label: 'Maat', description: 'Bijvoorbeeld: 30 × 40 cm' }),
        medium: fields.text({ label: 'Verf', description: 'Bijvoorbeeld: Oil Paint' }),
        surface: fields.text({ label: 'Ondergrond', description: 'Bijvoorbeeld: Canvas Panel' }),
        frame: fields.text({ label: 'Lijst', description: 'Bijvoorbeeld: Included (Color: Black) of Not included (optional)' }),
        type: fields.text({ label: 'Soort', description: 'Bijvoorbeeld: Oil painting' }),
        year: fields.text({ label: 'Jaar' }),
        sku: fields.text({ label: 'SKU', description: 'Zoals in je portfolio-sheet, bijvoorbeeld RVG20261206' }),
        collections: fields.multiselect({
          label: 'Collecties',
          options: (collectionsJson as { handle: string; title: string }[]).map((c) => ({ label: c.title, value: c.handle })),
        }),
        tags: fields.array(fields.text({ label: 'Tag' }), { label: 'Tags', itemLabel: (p) => p.value }),
        seoTitle: fields.text({ label: 'SEO-titel', description: 'Wat Google als titel toont, max. ±60 tekens.' }),
        seoDescription: fields.text({
          label: 'SEO-omschrijving',
          description: 'Wat Google onder de titel toont, max. ±155 tekens.',
          multiline: true,
          validation: { length: { max: 165 } },
        }),
        added: fields.text({ label: 'Toegevoegd op', description: 'Bepaalt de volgorde: nieuwste werken staan bovenaan.' }),
        body: fields.markdoc({ label: 'Beschrijving (Engels)', extension: 'md' }),
      },
    }),
  },
});
