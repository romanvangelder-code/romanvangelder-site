# Werkafspraken voor Claude

Lees eerst `README.md`: daar staat hoe de inhoud is opgebouwd (`content/`, `public/images/`, vertalingen).

## Nieuw schilderij online zetten vanuit het portfolio

Roman vraagt bijvoorbeeld: *"Zet RVG20261206 online"* of *"Zet Goudswaard op de site"*.

**Bronnen**
- Portfolio-sheet (Google Sheets, tab `Data`): spreadsheet-id `1U10BcMaiShaEVIAomx5YyFXk0Xm7IIL4qriFod-jUPg`. Rij 2 zijn de kolomkoppen, data begint op rij 5. Zoek de rij op SKU (kolom A).
- Foto's: map op Romans server `/Volumes/photo/Art/Portfolio/<SKU> <Titel>/2_Final/` (alleen-lezen aanvragen). Hoofdfoto is het bestand `<Titel>_Roman_van_Gelder_<maat>_<SKU>.jpg|png`; `2_Final/In_situ/` bevat sfeerfoto's aan de muur. Staat 2_Final leeg, kijk dan in de hoofdmap van het werk naar een bestand met die naam en vraag Roman welke foto's mee moeten.

**Van sheet naar site**

| Sheet | Site (`content/artworks/<slug>.md`) |
|---|---|
| SKU | `sku` |
| Title | `title` (zonder "Study no. X" als dat er alleen als nummering voor staat; zet het nummer dan in de beschrijving) |
| Description | basis voor de beschrijving (Engels, uitgebreid tot 2 à 3 alinea's in Romans toon) |
| Media | `medium` + `type` (Oil → "Oil Paint" / "Oil painting", Acrylic → "Acrylic Paint" / "Acrylic painting") |
| Substrate | `surface` (Canvas panel → "Canvas Panel", Oil paper → "Paper") |
| H x W (cm) | `size` als `"H × W cm"` |
| Date completed | `year`; `added` = vandaag |
| Pricing (kolom Z) | `price` |
| Gift = Sold / Private | niet online zetten (of `status: "sold"` als Roman dat vraagt) |

De prijs komt uit kolom **Z `Pricing`** (niet uit `Price per cm2`). Is Pricing leeg, vraag Roman de prijs. Roman past prijzen aan in de sheet; vraagt hij om de prijzen bij te werken, vergelijk dan kolom Z met `price` van alle beschikbare werken en neem de verschillen over. Kies `collections` en `tags` zelf op basis van het onderwerp en noem ze in je antwoord.

**Stappen**
1. Haal de rij uit de sheet en de foto's uit 2_Final (HEIC eerst omzetten naar JPG).
2. Schrijf een gegevensbestand (JSON) met alle velden, SEO-titel (max. ±60 tekens), SEO-omschrijving (max. ±155 tekens) en een alt-tekst per foto.
3. `node scripts/add-artwork.mjs <gegevens.json> <hoofdfoto> [sfeerfoto's ...]`: verkleint de foto's naar max. 2000 px en maakt het tekstbestand.
4. Voeg de vertalingen toe in `content/translations/{nl,de,fr}/artworks/<slug>.md`.
5. `npm run check`, en `npm run build` als je iets aan de code veranderde.
6. Commit op een branch en open een pull request; Roman kijkt de preview van Vercel na en merget.
