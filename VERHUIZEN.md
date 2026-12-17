# Van Shopify naar Vercel: stappenplan

Volg de stappen op volgorde. Shopify blijft gewoon draaien tot en met stap 7, dus er is geen downtime.

## 1. Accounts klaarzetten

- **Mollie**: maak een account op mollie.com (als je dat nog niet hebt) en rond de verificatie af (KvK, bankrekening). Zet iDEAL, creditcard, Bancontact en eventueel PayPal aan. Kosten: alleen per transactie (iDEAL ± €0,29), geen abonnement.
- **E-mail**: de site mailt via de TransIP-mailbox contact@romanvangelder.com (SMTP_HOST=smtp.transip.email, SMTP_PORT=465, SMTP_USER, SMTP_PASS in Vercel). Resend is niet nodig.
- **GitHub-token**: github.com → Settings → Developer settings → Fine-grained tokens → *Generate new token*. Alleen repository `romanvangelder-site`, permissie **Contents: Read and write**, looptijd 1 jaar (zet een herinnering om hem te vernieuwen).

## 2. Project in Vercel aanmaken

1. vercel.com → **Add New… → Project** → kies de GitHub-repository `romanvangelder-site` → **Deploy**.
2. Project → **Settings → Environment Variables**, voeg toe (voor *Production* en *Preview*):
   - `MOLLIE_API_KEY` = je **test**-sleutel (`test_…`) uit Mollie
   - `RESEND_API_KEY`, `MAIL_FROM`, `MAIL_TO`
   - `GITHUB_TOKEN`, `GITHUB_REPO` = `romanvangelder-code/romanvangelder-site`
   - `SITE_URL` = voorlopig het Vercel-adres (bijv. `https://romanvangelder-site.vercel.app`), na stap 6 `https://www.romanvangelder.com`
3. **Deployments → Redeploy** zodat de instellingen actief worden.

## 3. Testen op het Vercel-adres

- Klik door alle pagina's, ook op je telefoon.
- Doe een testbestelling: Mollie toont in testmodus een testscherm waar je *Paid* kiest. Controleer dat je de bestelmail krijgt, dat de koper-mail aankomt en dat het werk na ± 1 minuut op **Sold** staat. Zet het werk daarna in GitHub weer op `available`.
- Verstuur het contactformulier en het opdrachtformulier.

## 4. Live-sleutel

Vervang in Vercel `MOLLIE_API_KEY` door de **live**-sleutel (`live_…`) en redeploy. Controleer daarna met een bestelling tot aan de Mollie-betaalpagina: daar mag geen "test mode" meer staan. Sluit de pagina dan; er wordt niets afgeschreven zolang je niet betaalt.

## 5. Verlaag de TTL (een dag van tevoren)

Zet bij je huidige DNS-beheerder de TTL van de `www`- en `@`-records op 300 seconden (5 minuten). Dan gaat de overstap straks snel.

## 6. Domein overzetten

**Belangrijk vooraf: e-mail.** Kijk eerst waar `contact@romanvangelder.com` draait (bijv. Google Workspace, Outlook, of je provider). Neem alle **MX**- en **TXT**-records die bij je e-mail horen ongewijzigd mee, anders komt er geen mail meer binnen.

1. Vercel → Project → **Settings → Domains** → voeg `www.romanvangelder.com` en `romanvangelder.com` toe. Kies dat `romanvangelder.com` doorstuurt naar `www.romanvangelder.com`.
2. Vercel laat zien welke records nodig zijn, meestal:
   - `A`-record voor `@` → `76.76.21.21`
   - `CNAME`-record voor `www` → het adres dat Vercel toont (eindigt op `vercel-dns.com`)
3. Waar staat je domein?
   - **Gekocht via Shopify** (Shopify admin → Settings → Domains toont "Managed by Shopify"): je kunt de DNS-records daar aanpassen (Domains → je domein → **Domain settings → Edit DNS settings**). Vervang het `A`-record en het `www`-CNAME door die van Vercel. Daarna, *voordat je Shopify opzegt*, het domein laten verhuizen naar een andere registrar (bijv. Vercel zelf, TransIP of Cloudflare) via **Transfer domain**; anders verlies je het domein bij opzeggen.
   - **Gekocht bij een andere partij** (TransIP, Strato, GoDaddy…): pas daar de twee records aan.
4. Laat de MX- en SPF-records van TransIP staan, zodat mail voor contact@romanvangelder.com blijft werken.
5. Wacht tot Vercel bij beide domeinen een groen vinkje toont (meestal binnen een uur). Vercel regelt het SSL-certificaat zelf.
6. Zet `SITE_URL` in Vercel op `https://www.romanvangelder.com` en redeploy.
7. Doe nog één echte bestelling met een klein bedrag (of zet tijdelijk een werk van €1 online) en betaal terug via Mollie.

## 7. Google Search Console (direct na de overstap)

1. search.google.com/search-console → property `romanvangelder.com` (de verificatie-tag staat al in de nieuwe site, en een DNS-verificatie blijft ook gewoon werken).
2. **Sitemaps** → verwijder de oude Shopify-sitemap en dien `https://www.romanvangelder.com/sitemap.xml` in.
3. **URL-inspectie** → test de homepage en 3 à 4 productpagina's → **Indexering aanvragen**.
4. Kijk de eerste 2 à 4 weken wekelijks bij **Pagina's** of er nieuwe 404-fouten verschijnen. Stuur ze naar Claude; die voegt een redirect toe.
5. Google Merchant Center (als je dat gebruikt voor Google Shopping): de productfeed kwam van Shopify. Gebruik voorlopig de automatische feed via je website (Merchant Center → Products → Add products → *Website crawl*); de productpagina's hebben de juiste structured data.
6. Bing Webmaster Tools: importeer de site vanuit Search Console.

## 8. Shopify opzeggen (pas als alles werkt)

Vink eerst af:
- [ ] De nieuwe site draait op www.romanvangelder.com met slotje
- [ ] Een echte Mollie-betaling is gelukt en de mails kwamen aan
- [ ] Oude links werken (bijv. `/collections/all/products/inner-chaos` en `/portfolio_item/landscape-paintings` sturen netjes door)
- [ ] E-mail op contact@romanvangelder.com komt nog binnen
- [ ] Het domein staat niet meer bij Shopify (of is verhuisd)
- [ ] Je hebt de klant- en bestelgegevens uit Shopify geëxporteerd (Customers → Export, Orders → Export) voor je administratie
- [ ] Reviews uit Judge.me geëxporteerd (Judge.me → Settings → Export reviews) als je ze wilt bewaren

Daarna: Shopify admin → Settings → Plan → **Deactivate store**.

## Wat er anders is dan bij Shopify

- **Nieuwsbrief**: aanmeldingen gaan rechtstreeks naar MailerLite, groep *Nieuwsbrief*, zodra `MAILERLITE_API_KEY` in Vercel staat (MailerLite → Integrations → MailerLite API → Generate new token). Je krijgt van elke aanmelding ook een mail op contact@romanvangelder.com. De bestaande abonnees uit Shopify staan al in die groep.
- **Reviews**: de 5 bestaande Judge.me-reviews staan vast op de site (content/reviews.json). Nieuwe reviews voeg je daar toe.
- **Shopify Forms** (opdrachtformulier) is vervangen door een eigen formulier dat naar je mailbox gaat. Alle formulieren mailen via je TransIP-mailbox.
- **Kortingscodes** zijn er (nog) niet.
