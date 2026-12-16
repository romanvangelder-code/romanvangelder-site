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

export function shippingFor(country: string, pickup: boolean): number {
  if (pickup) return shipping.pickup.price;
  if (country === 'NL') return shipping.NL.price;
  if (euCountries.includes(country)) return shipping.EU.price;
  if (intCountries.includes(country)) return shipping.INT.price;
  throw new Error('We do not ship to this country yet');
}

export const menu = [
  { title: 'Home', url: '/' },
  {
    title: 'About me',
    url: '/pages/about-me-details',
    items: [
      { title: 'Artist Bio', url: '/pages/about-me-details' },
      { title: 'Artist Statement', url: '/pages/about-me' },
      { title: 'Painting Commissions', url: '/pages/custom-oil-and-portrait-paintings-for-sale' },
      { title: 'FAQ', url: '/pages/faq' },
    ],
  },
  { title: 'Art for sale', url: '/collections/all' },
  {
    title: 'Collections',
    url: '/pages/collections',
    items: [
      { title: 'Abstract', url: '/collections/abstract-intuitive-paintings' },
      { title: 'Animal', url: '/collections/animal-pet-portrait-paintings' },
      { title: 'Floral', url: '/collections/botanical-floral-paintings' },
      { title: 'Land & Seascape', url: '/collections/landscape-seascape-paintings' },
      { title: 'Portrait', url: '/collections/portrait-paintings' },
      { title: 'Still Life', url: '/collections/still-life-paintings' },
    ],
  },
  { title: 'Contact', url: '/pages/contact' },
  { title: 'Art News', url: '/blogs/news' },
];

export const formatPrice = (n: number) =>
  '€' + n.toLocaleString('en-GB', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
