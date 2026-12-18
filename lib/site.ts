import { dict, href, newsLangs, type Lang } from './i18n';

// Algemene instellingen van de website. Pas hier gegevens aan die op meerdere plekken terugkomen.
export const site = {
  name: 'Roman van Gelder Fine Art',
  artist: 'Roman van Gelder',
  url: 'https://www.romanvangelder.com',
  email: 'contact@romanvangelder.com',
  title: 'Original Fine Art Paintings | Roman van Gelder',
  description:
    'Discover original fine art paintings by Dutch artist Roman van Gelder. Explore abstract art, landscapes, florals and portraits, or commission a painting.',
  address: {
    street: 'Rubensdreef 26',
    postalCode: '3262 TL',
    city: 'Oud-Beijerland',
    country: 'NL',
  },
  social: {
    Instagram: 'https://www.instagram.com/romanvangelder_art',
    Facebook: 'https://www.facebook.com/romanvangelder.art',
    YouTube: 'https://www.youtube.com/@RomanvanGelderArt',
    TikTok: 'https://www.tiktok.com/@romanvangelder_art',
    Threads: 'https://www.threads.com/@romanvangelder_art',
  } as Record<string, string>,
  googleSiteVerification: 'L7ZPzEUWxlY3pjNmRa5DtFS-zLTDbIPiYz4DMfPMKf8',
  googleAnalyticsId: 'G-60E9RHC80L',
  googleAdsId: 'AW-16707797846',
  charity: 'For every painting sold, 2% is donated to the Alzheimer Foundation (Alzheimer Nederland).',
};

// Verzendkosten per regio (in euro). Ophalen in Oud-Beijerland is gratis.
export const shipping = {
  pickup: { label: 'Pick up in Oud-Beijerland (free)', price: 0 },
  NL: { label: 'Netherlands', price: 5.45 },
  EU: { label: 'European Union', price: 18.0 },
  INT: { label: 'Outside the EU', price: 19.95 },
};

export const euCountries = ['AT','BE','BG','HR','CY','CZ','DE','DK','EE','FI','FR','GR','HU','IE','IT','LV','LT','LU','MT','PL','PT','RO','SK','SI','ES','SE'];
export const intCountries = ['AE','AU','CA','CH','GB','HK','IL','JP','KR','MY','NO','NZ','SG','US'];

// Alle landen waar we naartoe verzenden, met de prijs en de verzendtijd in dagen (pas aan als dat per regio verschilt).
// Gebruikt door de Google Merchant Center-feed en de gestructureerde data op de productpagina's.
export const shippingTable: { country: string; price: number; transitDays: [number, number] }[] = [
  { country: 'NL', price: shipping.NL.price, transitDays: [1, 7] },
  ...euCountries.map((country) => ({ country, price: shipping.EU.price, transitDays: [1, 7] as [number, number] })),
  ...intCountries.map((country) => ({ country, price: shipping.INT.price, transitDays: [1, 7] as [number, number] })),
];
// Tijd om een schilderij in te pakken en te versturen (werkdagen).
export const handlingDays: [number, number] = [1, 5];

export function shippingFor(country: string, pickup: boolean): number {
  if (pickup) return shipping.pickup.price;
  if (country === 'NL') return shipping.NL.price;
  if (euCountries.includes(country)) return shipping.EU.price;
  if (intCountries.includes(country)) return shipping.INT.price;
  throw new Error('We do not ship to this country yet');
}

export type MenuItem = { title: string; url: string; items?: { title: string; url: string }[] };

// Het hoofdmenu, in de gekozen taal. Nieuws bestaat alleen in het Engels en staat daarom alleen in het Engelse menu.
export function menuFor(lang: Lang): MenuItem[] {
  const m = dict(lang).menu;
  const u = (p: string) => href(lang, p);
  return [
    { title: m.home, url: u('/') },
    {
      title: m.about,
      url: u('/pages/about-me-details'),
      items: [
        { title: m.bio, url: u('/pages/about-me-details') },
        { title: m.statement, url: u('/pages/about-me') },
        { title: m.commissions, url: u('/pages/custom-oil-and-portrait-paintings-for-sale') },
        { title: m.faq, url: u('/pages/faq') },
      ],
    },
    { title: m.forSale, url: u('/collections/all') },
    {
      title: m.collections,
      url: u('/pages/collections'),
      items: [
        { title: m.abstract, url: u('/collections/abstract-intuitive-paintings') },
        { title: m.animal, url: u('/collections/animal-pet-portrait-paintings') },
        { title: m.floral, url: u('/collections/botanical-floral-paintings') },
        { title: m.landscape, url: u('/collections/landscape-seascape-paintings') },
        { title: m.portrait, url: u('/collections/portrait-paintings') },
        { title: m.stillLife, url: u('/collections/still-life-paintings') },
      ],
    },
    { title: m.contact, url: u('/pages/contact') },
    ...(newsLangs.includes(lang) ? [{ title: m.news, url: u('/blogs/news') }] : []),
  ];
}

export const formatPrice = (n: number) =>
  '€' + n.toLocaleString('en-GB', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
