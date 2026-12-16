# romanvangelder.com

De website en webshop van Roman van Gelder Fine Art. Gebouwd met Next.js, gehost op Vercel, betalingen via Mollie.

## Handleiding: zelf iets aanpassen

Alle inhoud staat in gewone tekstbestanden in de map `content/`. Na elke wijziging op GitHub zet Vercel de site binnen ongeveer een minuut automatisch online.

Je kunt bestanden direct op github.com aanpassen (open het bestand, klik op het potloodje, daarna op **Commit changes**). Of je vraagt het aan Claude, bijvoorbeeld: *"Voeg een nieuw schilderij toe: 'Morning Tulips', 30×30 cm, olieverf op paneel, €450, hier zijn de foto's"*.

### Een prijs aanpassen

1. Open `content/artworks/<naam-van-het-werk>.md`, bijvoorbeeld `content/artworks/inner-chaos.md`.
2. Verander het getal achter `price:`, bijvoorbeeld `price: 1950`. Geen euroteken, geen punt voor duizendtallen.
3. Klik op **Commit changes**.

### Een werk op verkocht zetten (of weer beschikbaar maken)

Verander `status: "available"` in `status: "sold"`, of andersom. Verkochte werken blijven zichtbaar met het label **Sold**, zodat ze in Google blijven staan en mensen een opdracht kunnen aanvragen. Werken die online verkocht worden, zet de site zelf op verkocht.

### Een nieuw kunstwerk toevoegen

1. Kies een korte naam met kleine letters en streepjes, bijvoorbeeld `morning-tulips`. Dit wordt het webadres: `www.romanvangelder.com/products/morning-tulips`. Verander deze naam later niet meer.
2. Zet de foto's in een nieuwe map `public/images/artworks/morning-tulips/` als `1.jpg`, `2.jpg`, enzovoort. Foto 1 is de hoofdfoto. Ideaal: JPG, ongeveer 2000 pixels breed.
3. Kopieer `content/_template/nieuw-kunstwerk.md` naar `content/artworks/morning-tulips.md` en vul alles in:
   - `title`, `price`, `size`, `medium`, `surface`, `frame`, `year`
   - `collections`: één of meer van `botanical-floral-paintings`, `landscape-seascape-paintings`, `animal-pet-portrait-paintings`, `portrait-paintings`, `abstract-intuitive-paintings`, `still-life-paintings`
   - `featured: true` als het werk op de homepage moet staan
   - `seoTitle` (max. ±60 tekens) en `seoDescription` (max. ±155 tekens): dit ziet men in Google
   - `alt` bij elke foto: een korte beschrijving van wat er op de foto staat (belangrijk voor Google Afbeeldingen)
   - `added`: de datum van vandaag, zodat het werk bovenaan komt
4. Schrijf onder de tweede `---` de beschrijving.
5. Commit. Klaar.

Controleren of alles klopt kan met `npm run check` (of vraag Claude dat te doen).

### Andere teksten

| Wat | Bestand |
|---|---|
| Artist Bio, Artist Statement, Contact, Commissions, Pet portraits | `content/pages/*.md` |
| Veelgestelde vragen (FAQ) | `content/faq.json` |
| Collecties (titels en teksten) | `content/collections.json` |
| Nieuwsberichten | `content/news/*.md` |
| Voorwaarden, privacy, retour, verzending | `content/policies/*.md` |
| Menu, verzendkosten, e-mailadres, social media | `lib/site.ts` |
| Teksten op de homepage | `app/page.tsx` |

## Hoe de webshop werkt

1. Een bezoeker legt één of meer werken in de winkelwagen en vult bij **Checkout** naam en adres in.
2. De site berekent de verzendkosten (NL €5,45, EU €18, buiten de EU €19,95, ophalen gratis) en stuurt de bezoeker naar Mollie.
3. Na betaling roept Mollie de site aan (`/api/mollie-webhook`). De site:
   - zet de verkochte werken op `sold` via GitHub (Vercel publiceert dat automatisch),
   - mailt jou de bestelling met het verzendadres,
   - mailt de koper een bevestiging.
4. Je ziet alle betalingen en kunt terugbetalen in het Mollie-dashboard.

## Instellingen in Vercel (Environment Variables)

Zie `.env.example` voor de lijst. Sleutels staan alleen in Vercel, nooit in de code.

## Lokaal draaien (voor ontwikkelaars)

```
npm install
npm run dev
```
