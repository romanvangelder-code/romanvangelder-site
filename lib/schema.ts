import { site } from './site';
import type { Artwork, Collection } from './content';
import { href, type Lang } from './i18n';

const abs = (p: string) => (p.startsWith('http') ? p : site.url + p);
export const artistId = site.url + '/#artist';
export const orgId = site.url + '/#organization';

export const personLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'Person',
  '@id': artistId,
  name: site.artist,
  jobTitle: 'Painter',
  description:
    'Self-taught Dutch painter of colourful, layered, semi-realistic oil paintings of flowers, landscapes, still lifes and pet portraits. Takes commissions.',
  image: abs('/images/site/roman-knokke.jpg'),
  birthPlace: { '@type': 'Place', name: 'Rotterdam, Netherlands' },
  homeLocation: { '@type': 'Place', name: 'Oud-Beijerland, Netherlands' },
  nationality: { '@type': 'Country', name: 'Netherlands' },
  alumniOf: [
    { '@type': 'EducationalOrganization', name: 'Grafisch Lyceum Rotterdam' },
    { '@type': 'CollegeOrUniversity', name: 'Inholland University of Applied Sciences' },
  ],
  memberOf: { '@type': 'Organization', name: 'NABK (Nederlandse Associatie van Beeldende Kunstenaars)' },
  knowsAbout: ['Oil painting', 'Acrylic painting', 'Floral painting', 'Still life', 'Landscape painting', 'Pet portraits', 'Abstract art'],
  url: site.url,
  email: site.email,
  worksFor: { '@id': orgId },
  sameAs: Object.values(site.social),
});

export const organizationLd = () => ({
  '@context': 'https://schema.org',
  '@type': ['Organization', 'ArtGallery'],
  '@id': orgId,
  name: site.name,
  url: site.url,
  logo: abs('/images/site/logo.png'),
  image: abs('/images/site/hero.jpg'),
  email: site.email,
  founder: { '@id': artistId },
  address: {
    '@type': 'PostalAddress',
    addressLocality: site.address.city,
    addressCountry: site.address.country,
  },
  sameAs: Object.values(site.social),
});

export const websiteLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': site.url + '/#website',
  name: site.name,
  url: site.url,
  publisher: { '@id': orgId },
  potentialAction: {
    '@type': 'SearchAction',
    target: site.url + '/search?q={search_term_string}',
    'query-input': 'required name=search_term_string',
  },
});

export function artworkLd(a: Artwork, lang: Lang = 'en') {
  const url = site.url + href(lang, `/products/${a.handle}`);
  const dims = a.size.match(/([\d.,]+)\s*[×x]\s*([\d.,]+)/);
  return [
    {
      '@context': 'https://schema.org',
      '@type': ['VisualArtwork', 'Product'],
      '@id': url + '#artwork',
      name: a.title,
      url,
      inLanguage: lang,
      image: a.images.map((i) => abs(i.src)),
      description: a.seoDescription || a.text.slice(0, 300),
      sku: a.sku || undefined,
      artform: 'Painting',
      artMedium: a.medium || undefined,
      artworkSurface: a.surface || undefined,
      dateCreated: a.year || undefined,
      ...(dims ? { width: { '@type': 'Distance', name: dims[1].replace(',', '.') + ' cm' }, height: { '@type': 'Distance', name: dims[2].replace(',', '.') + ' cm' } } : {}),
      artEdition: 1,
      creator: { '@id': artistId },
      brand: { '@type': 'Brand', name: site.artist },
      category: 'Arts & Entertainment > Hobbies & Creative Arts > Artwork > Paintings',
      offers: {
        '@type': 'Offer',
        url,
        price: a.price.toFixed(2),
        priceCurrency: 'EUR',
        availability: a.status === 'available' ? 'https://schema.org/InStock' : 'https://schema.org/SoldOut',
        itemCondition: 'https://schema.org/NewCondition',
        seller: { '@id': orgId },
        shippingDetails: [
          { country: 'NL', rate: 5.45 },
          { country: 'BE', rate: 18 },
          { country: 'DE', rate: 18 },
        ].map((s) => ({
          '@type': 'OfferShippingDetails',
          shippingRate: { '@type': 'MonetaryAmount', value: s.rate, currency: 'EUR' },
          shippingDestination: { '@type': 'DefinedRegion', addressCountry: s.country },
          deliveryTime: {
            '@type': 'ShippingDeliveryTime',
            handlingTime: { '@type': 'QuantitativeValue', minValue: 1, maxValue: 5, unitCode: 'DAY' },
            transitTime: { '@type': 'QuantitativeValue', minValue: 1, maxValue: 7, unitCode: 'DAY' },
          },
        })),
        hasMerchantReturnPolicy: {
          '@type': 'MerchantReturnPolicy',
          applicableCountry: 'NL',
          returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
          merchantReturnDays: 14,
          returnMethod: 'https://schema.org/ReturnByMail',
          returnFees: 'https://schema.org/ReturnShippingFees',
        },
      },
    },
  ];
}

export function breadcrumbLd(items: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: abs(it.url) })),
  };
}

export function collectionLd(c: Pick<Collection, 'title' | 'handle'>, items: Artwork[], description?: string, lang: Lang = 'en') {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: c.title,
    url: site.url + href(lang, `/collections/${c.handle}`),
    inLanguage: lang,
    description,
    about: { '@id': artistId },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: items.length,
      itemListElement: items.map((a, i) => ({ '@type': 'ListItem', position: i + 1, url: site.url + href(lang, `/products/${a.handle}`), name: a.title })),
    },
  };
}

export function faqLd(faq: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
}

export function articleLd(a: { title: string; handle: string; date: string; image?: string; summary?: string; lang?: string }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: a.title,
    url: `${site.url}${a.lang && a.lang !== 'en' ? `/${a.lang}` : ''}/blogs/news/${a.handle}`,
    inLanguage: a.lang || 'en',
    datePublished: a.date,
    image: a.image ? abs(a.image) : undefined,
    description: a.summary || undefined,
    author: { '@id': artistId },
    publisher: { '@id': orgId },
  };
}
