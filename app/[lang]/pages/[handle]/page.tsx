import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { getPages, getPage, getCollections, artworksIn, getFaq, excerpt, getArtworks, getHero } from '@/lib/content';
import PageHero from '@/components/PageHero';
import ContactForm from '@/components/ContactForm';
import JsonLd from '@/components/JsonLd';
import { faqLd, breadcrumbLd, personLd } from '@/lib/schema';
import Reviews from '@/components/Reviews';
import CollectionsSlider from '@/components/CollectionsSlider';
import ArtworkSlider from '@/components/ArtworkSlider';
import NewsSlider from '@/components/NewsSlider';
import { site } from '@/lib/site';
import { dict, href, alternates, type Lang, newsLangs } from '@/lib/i18n';

type Props = { params: Promise<{ lang: string; handle: string }> };
// Deze pagina's zijn samengevoegd met de collectiepagina's (zie next.config.ts redirects)
const merged = ['abstract-intuitive-paintings', 'animal-pet-portrait-paintings', 'botanical-floral-paintings', 'landscapes-seascapes', 'portrait-paintings'];

export function generateStaticParams() {
  return [...getPages().map((p) => ({ handle: p.handle })).filter((p) => !merged.includes(p.handle)), { handle: 'faq' }];
}
export const dynamicParams = false;

function load(handle: string, lang: Lang) {
  if (handle === 'faq') return { handle, title: dict(lang).pages.faqTitle, html: '', text: '', data: {} as Record<string, any> };
  return getPage(handle, lang);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle, lang: l } = await params;
  const lang = l as Lang;
  const p = load(handle, lang);
  if (!p) return {};
  const t = dict(lang).pages;
  const m = t.meta[handle];
  return {
    title: m?.title || p.data.seoTitle || t.titleSuffix(p.title),
    description: m?.description || p.data.seoDescription?.replace(/\.\.\.$/, '') || excerpt(p.text),
    alternates: alternates(lang, `/pages/${handle}`),
  };
}

export default async function Page({ params }: Props) {
  const { handle, lang: l } = await params;
  const lang = l as Lang;
  const d = dict(lang);
  const t = d.pages;
  const u = (x: string) => href(lang, x);
  const p = load(handle, lang);
  if (!p || merged.includes(handle)) notFound();
  const crumbs = breadcrumbLd([{ name: d.menu.home, url: u('/') }, { name: p.title, url: u(`/pages/${handle}`) }]);

  if (handle === 'collections') {
    return (
      <>
        <JsonLd data={crumbs} />
        <PageHero title={d.common.shopByCollection} subtitle={t.collectionsSubtitle} hero={getHero('pages/collections', lang)} />
        <CollectionsSlider lang={lang} />
        <Reviews lang={lang} />
      </>
    );
  }

  if (handle === 'faq') {
    const faq = getFaq(lang);
    return (
      <>
        <JsonLd data={[faqLd(faq), crumbs]} />
        <PageHero title={t.faqTitle} subtitle={t.faqSubtitle} hero={getHero('pages/faq', lang)} />
        <div className="narrow section faq">
          {faq.map((f) => (
            <details key={f.q} open>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
          <p style={{ marginTop: 32 }}>{t.anotherQuestion} <Link href={u('/pages/contact')}>{t.sendMessage}</Link>.</p>
        </div>
        <Reviews lang={lang} />
      </>
    );
  }

  const isCommission = handle === 'custom-oil-and-portrait-paintings-for-sale' || handle === 'custom-pet-portraits-from-photos';
  const commissionFaq = isCommission ? extractFaq(p.html) : [];
  return (
    <>
      <JsonLd data={[crumbs, ...(handle === 'about-me-details' ? [{ '@context': 'https://schema.org', '@type': 'ProfilePage', mainEntity: personLd() }] : []), ...(commissionFaq.length ? [faqLd(commissionFaq)] : [])]} />
      <PageHero title={p.title} subtitle={p.data.subtitle} hero={getHero(`pages/${handle}`, lang)} />
      <div className="narrow section">
        <div className="prose" dangerouslySetInnerHTML={{ __html: p.html }} />
        {handle === 'contact' && (
          <>
            <p>{t.email}: <a href={`mailto:${site.email}`}>{site.email}</a></p>
            <ContactForm />
          </>
        )}
        {isCommission && (
          <div className="box" style={{ marginTop: 40 }}>
            <h3>{t.requestCommission}</h3>
            <ContactForm kind="commission" />
          </div>
        )}
        {isCommission && (
          <p className="center" style={{ marginTop: 24 }}>
            <Link className="btn btn-outline" href={u('/gift-card')}>{d.gift.title}</Link>
          </p>
        )}
      </div>
      {isCommission && <Reviews lang={lang} title={d.common.reviewsCollectors} />}
      {handle === 'custom-pet-portraits-from-photos' && <ArtworkSlider title={t.petPortraits} items={artworksIn('animal-pet-portrait-paintings', lang)} link={{ href: u('/collections/animal-pet-portrait-paintings'), label: d.common.viewCollection }} />}
      {handle === 'custom-oil-and-portrait-paintings-for-sale' && <ArtworkSlider title={t.examples} items={getArtworks(lang).filter((a) => a.featured)} link={{ href: u('/collections/all'), label: d.common.viewAll }} />}
      {(handle === 'about-me' || handle === 'about-me-details') && (
        <>
          <ArtworkSlider title={d.common.availablePaintings} items={getArtworks(lang).filter((a) => a.status === 'available').slice(0, 12)} link={{ href: u('/collections/all'), label: d.common.viewAll }} />
          {newsLangs.includes(lang) && <NewsSlider lang={lang} />}
        </>
      )}
      {handle === 'contact' && <Reviews lang={lang} />}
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
