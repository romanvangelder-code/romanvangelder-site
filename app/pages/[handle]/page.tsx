import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { getPages, getPage, getCollections, artworksIn, getFaq, excerpt, getArtworks } from '@/lib/content';
import PageHero from '@/components/PageHero';
import ContactForm from '@/components/ContactForm';
import JsonLd from '@/components/JsonLd';
import { faqLd, breadcrumbLd, personLd } from '@/lib/schema';
import Reviews from '@/components/Reviews';
import CollectionsSlider from '@/components/CollectionsSlider';
import ArtworkSlider from '@/components/ArtworkSlider';
import NewsSlider from '@/components/NewsSlider';
import { site } from '@/lib/site';

type Props = { params: Promise<{ handle: string }> };
// Deze pagina's zijn samengevoegd met de collectiepagina's (zie next.config.ts redirects)
const merged = ['abstract-intuitive-paintings', 'animal-pet-portrait-paintings', 'botanical-floral-paintings', 'landscapes-seascapes', 'portrait-paintings'];

export function generateStaticParams() {
  return [...getPages().map((p) => ({ handle: p.handle })).filter((p) => !merged.includes(p.handle)), { handle: 'faq' }];
}
export const dynamicParams = false;

const meta: Record<string, { title: string; description: string }> = {
  'about-me-details': { title: 'About Roman van Gelder – Dutch Painter | Artist Bio', description: 'Roman van Gelder is a self-taught Dutch painter from Oud-Beijerland, known for colourful, layered, semi-realistic oil paintings of flowers, landscapes and pets.' },
  'about-me': { title: 'Artist Statement – Painting Everlasting Memories | Roman van Gelder', description: 'Why Dutch artist Roman van Gelder paints: capturing life’s fleeting beauty in layered oil paintings, inspired by his family’s story with Alzheimer’s.' },
  contact: { title: 'Contact Roman van Gelder Fine Art', description: 'Questions about a painting or a commission? Contact Dutch artist Roman van Gelder in Oud-Beijerland, the Netherlands. Reply within two working days.' },
  collections: { title: 'Art Collections | Roman van Gelder', description: 'Browse original paintings by Roman van Gelder by theme: floral, landscape and seascape, animal and pet portraits, portraits, still life and abstract art.' },
  faq: { title: 'FAQ – Buying Art & Commissions | Roman van Gelder', description: 'Answers about Roman van Gelder’s original paintings: prices, commissions, payment, shipping across Europe, returns and the artist himself.' },
};

function load(handle: string) {
  if (handle === 'faq') return { handle, title: 'Frequently Asked Questions', html: '', text: '', data: {} as Record<string, any> };
  return getPage(handle);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params;
  const p = load(handle);
  if (!p) return {};
  const m = meta[handle];
  return {
    title: m?.title || p.data.seoTitle || `${p.title} | Roman van Gelder`,
    description: m?.description || p.data.seoDescription?.replace(/\.\.\.$/, '') || excerpt(p.text),
    alternates: { canonical: `/pages/${handle}` },
  };
}

export default async function Page({ params }: Props) {
  const { handle } = await params;
  const p = load(handle);
  if (!p || merged.includes(handle)) notFound();
  const crumbs = breadcrumbLd([{ name: 'Home', url: '/' }, { name: p.title, url: `/pages/${handle}` }]);

  if (handle === 'collections') {
    return (
      <>
        <JsonLd data={crumbs} />
        <PageHero title="Shop by collection" subtitle="An overview of my collections and different kinds of topics that I paint." />
        <CollectionsSlider title="Explore My Art Collections" />
        <Reviews />
      </>
    );
  }

  if (handle === 'faq') {
    const faq = getFaq();
    return (
      <>
        <JsonLd data={[faqLd(faq), crumbs]} />
        <PageHero title="Frequently Asked Questions" subtitle="About my paintings, commissions, payment and shipping." />
        <div className="narrow section faq">
          {faq.map((f) => (
            <details key={f.q} open>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
          <p style={{ marginTop: 32 }}>Another question? <Link href="/pages/contact">Send me a message</Link>.</p>
        </div>
        <Reviews />
      </>
    );
  }

  const isCommission = handle === 'custom-oil-and-portrait-paintings-for-sale' || handle === 'custom-pet-portraits-from-photos';
  const commissionFaq = isCommission ? extractFaq(p.html) : [];
  return (
    <>
      <JsonLd data={[crumbs, ...(handle === 'about-me-details' ? [{ '@context': 'https://schema.org', '@type': 'ProfilePage', mainEntity: personLd() }] : []), ...(commissionFaq.length ? [faqLd(commissionFaq)] : [])]} />
      <PageHero title={p.title} subtitle={p.data.subtitle} />
      <div className="narrow section">
        <div className="prose" dangerouslySetInnerHTML={{ __html: p.html }} />
        {handle === 'contact' && (
          <>
            <p>Email: <a href={`mailto:${site.email}`}>{site.email}</a></p>
            <ContactForm />
          </>
        )}
        {isCommission && (
          <div className="box" style={{ marginTop: 40 }}>
            <h3>Request your commission</h3>
            <ContactForm kind="commission" />
          </div>
        )}
      </div>
      {isCommission && <Reviews title="What collectors say" />}
      {handle === 'custom-pet-portraits-from-photos' && <ArtworkSlider title="Pet portraits I painted" items={artworksIn('animal-pet-portrait-paintings')} link={{ href: '/collections/animal-pet-portrait-paintings', label: 'View collection' }} />}
      {handle === 'custom-oil-and-portrait-paintings-for-sale' && <ArtworkSlider title="Examples of my work" items={getArtworks().filter((a) => a.featured)} link={{ href: '/collections/all', label: 'View all' }} />}
      {(handle === 'about-me' || handle === 'about-me-details') && (
        <>
          <ArtworkSlider title="Available paintings" items={getArtworks().filter((a) => a.status === 'available').slice(0, 12)} link={{ href: '/collections/all', label: 'View all' }} />
          <NewsSlider />
        </>
      )}
      {handle === 'contact' && <Reviews />}
    </>
  );
}

// Haalt vraag/antwoord-paren (vetgedrukte vraag + antwoord) uit een pagina voor FAQ structured data.
function extractFaq(html: string) {
  const out: { q: string; a: string }[] = [];
  const re = /<p><strong>([^<]+\?)<\/strong>\s*(?:<br>)?\s*([\s\S]*?)<\/p>/g;
  let m;
  while ((m = re.exec(html))) out.push({ q: m[1].trim(), a: m[2].replace(/<[^>]+>/g, '').trim() });
  return out.filter((f) => f.a);
}
