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

**Snelste manier:** vul het werk in je portfolio-sheet in, zet de foto's in `2_Final` en vraag Claude: *"Zet RVG20261206 online"*. Claude haalt titel, maat en materiaal uit de sheet, verkleint de foto's (`scripts/add-artwork.mjs`), schrijft de SEO-teksten en vertalingen en opent een pull request. Het stappenplan dat Claude volgt staat in `CLAUDE.md`.

Zelf doen kan ook:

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
| Bannerfoto bovenaan pagina's en collecties | `content/heroes.json` |
| Nieuwsberichten | `content/news/*.md` (Nederlands: `content/translations/nl/news/*.md`) |
| Voorwaarden, privacy, retour, verzending | `content/policies/*.md` |
| Menu, verzendkosten, e-mailadres, social media | `lib/site.ts` |
| Teksten op de homepage | `app/page.tsx` |

## Beheerscherm: www.romanvangelder.com/keystatic

Hier zie je al je schilderijen in één lijst (titel, prijs, status). Per werk pas je prijs, verkocht/te koop, maat, collecties, teksten en foto's aan. Foto's upload je met **Add**, de volgorde verander je door te slepen (de bovenste is de hoofdfoto). Klik op **Save**: het beheerscherm slaat de wijziging op in GitHub en Vercel zet de site binnen ongeveer een minuut online.

Je logt in met je GitHub-account. Vertalingen (NL, DE, FR) en SEO-teksten voor nieuwe werken kun je daarna aan Claude vragen.

### Eenmalig instellen (GitHub App)

1. Ga naar https://github.com/settings/apps/new en vul in:
   - **GitHub App name**: `romanvangelder-beheer` (of een andere vrije naam)
   - **Homepage URL**: `https://www.romanvangelder.com`
   - **Callback URL**: `https://www.romanvangelder.com/api/keystatic/github/oauth/callback`
     (klik op *Add Callback URL* en voeg ook `http://localhost:3000/api/keystatic/github/oauth/callback` toe als je lokaal wilt werken)
   - Vink **Request user authorization (OAuth) during installation** aan
   - **Webhook**: vink *Active* uit
   - **Repository permissions** → **Contents**: *Read and write*. **Pull requests**: *Read and write*
   - **Where can this GitHub App be installed?**: *Only on this account*
2. Klik op **Create GitHub App**. Noteer de **Client ID** en klik op **Generate a new client secret** (noteer die ook).
3. Klik links op **Install App** → installeer op je account, kies *Only select repositories* → `romanvangelder-site`.
4. Zet in Vercel (Project → Settings → Environment Variables) deze vier waarden en kies daarna **Redeploy**:
   - `KEYSTATIC_GITHUB_CLIENT_ID` = de Client ID
   - `KEYSTATIC_GITHUB_CLIENT_SECRET` = het client secret
   - `KEYSTATIC_SECRET` = een lange willekeurige tekst van minstens 40 tekens
   - `NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG` = de naam van de app zoals in het adres, bijvoorbeeld `romanvangelder-beheer`

Lokaal (`npm run dev`) werkt het beheerscherm zonder GitHub: wijzigingen komen dan direct in de bestanden.

## Talen (Engels, Nederlands, Duits, Frans)

De site staat in vier talen: Engels op `www.romanvangelder.com/...` (zoals altijd), Nederlands op `/nl/...`, Duits op `/de/...` en Frans op `/fr/...`. Google krijgt bij elke pagina door welke taalversies er zijn, zodat bezoekers uit Nederland, Duitsland en Frankrijk de juiste versie in de zoekresultaten zien. Bezoekers met een Nederlandse, Duitse of Franse browser zien bovenaan een melding met een link naar hun taal; rechtsboven staat een taalkiezer.

- Vertalingen van schilderijen, pagina's, collecties en FAQ staan in `content/translations/<nl|de|fr>/`, met dezelfde bestandsnamen als het Engelse origineel.
- Knoppen, menu's en vaste teksten staan in `lib/i18n/nl.ts`, `de.ts` en `fr.ts`.
- **Nieuw schilderij?** Prijs, maat, status en foto's komen altijd uit het Engelse bestand. Vraag Claude daarna om de vertalingen toe te voegen. Zolang een vertaling ontbreekt, toont de site in die taal de Engelse tekst en verwijst Google naar de Engelse pagina. `npm run check` laat zien welke vertalingen nog ontbreken.
- Nieuwsberichten staan in het Engels en Nederlands. De Nederlandse versie van een bericht staat in `content/translations/nl/news/`, met dezelfde bestandsnaam als het Engelse origineel (alleen `title`, `summary` en `imageAlt` bovenaan; datum en foto komen uit het Engelse bestand). Zonder vertaling verschijnt een bericht alleen in het Engels. Links in een Nederlands bericht beginnen met `/nl/`, bijvoorbeeld `/nl/products/inner-chaos`.
- De algemene voorwaarden en privacyverklaring zijn alleen in het Engels.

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
