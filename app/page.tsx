import Link from 'next/link';
import Image from 'next/image';
import { getArtworks, getCollections, getNews, artworksIn } from '@/lib/content';
import ArtworkCard from '@/components/ArtworkCard';

export default function Home() {
  const all = getArtworks();
  const featured = all.filter((a) => a.featured).slice(0, 8);
  const collections = getCollections();
  const news = getNews().slice(0, 3);
  return (
    <>
      <section className="hero">
        <Image className="bg" src="/images/site/hero.jpg" alt="Paintings by Roman van Gelder on exhibition at the Hoeksche Waard Town Hall" fill priority sizes="100vw" />
        <div className="wrap">
          <h1>Original Fine Art Paintings by Dutch Artist Roman van Gelder</h1>
          <p>Discover Unique, Hand-Painted Artworks Inspired by Nature, Life &amp; Emotion</p>
          <Link className="btn" href="/collections/all">View paintings</Link>
        </div>
      </section>

      <section className="section wrap">
        <div className="section-head">
          <h2>Welcome to Roman van Gelder Fine Art</h2>
          <Link href="/collections/all">View all</Link>
        </div>
        <div className="grid">{featured.map((a, i) => <ArtworkCard key={a.handle} a={a} priority={i < 4} />)}</div>
      </section>

      <section className="section wrap split">
        <div>
          <h3>Painting Everlasting Memories</h3>
          <p>
            Driven by my own desire to hold onto precious memories, I paint everlasting natural beauty with museum-quality precision, creating art that
            invites the free-spirited, design-conscious collector to relive their own moments of wonder, find solace, and appreciate life’s fleeting
            beauty, leaving behind a legacy of cherished moments for generations to come.
          </p>
          <Link className="btn" href="/pages/about-me">My Personal Story</Link>
        </div>
        <Link href="/pages/about-me">
          <Image src="/images/site/roman-knokke.jpg" alt="Roman van Gelder with his paintings at the Artist Meeting in the Grand Casino Knokke" width={2000} height={1333} sizes="(max-width: 760px) 100vw, 50vw" />
        </Link>
      </section>

      <section className="section wrap">
        <h2>Explore My Art Collections</h2>
        <div className="grid grid-3">
          {collections.map((c) => (
            <Link key={c.handle} href={`/collections/${c.handle}`} className="card">
              <div className="media">{c.image && <Image src={c.image} alt={c.title} fill sizes="(max-width: 720px) 50vw, 33vw" />}</div>
              <h3 className="center">{c.title} <span className="muted">({artworksIn(c.handle).length})</span></h3>
            </Link>
          ))}
        </div>
      </section>

      <section className="section wrap center">
        <img src="/images/site/alzheimer.svg" alt="Alzheimer Nederland" style={{ width: 90, margin: '0 auto 16px' }} />
        <p><strong>For every painting sold, 2% will be donated to the <a href="https://www.alzheimer-nederland.nl/">Alzheimer Foundation</a>, turning my art into a force for hope.</strong></p>
      </section>

      <section className="section wrap">
        <h3 className="center" style={{ marginBottom: 40 }}>My Artist Values</h3>
        <div className="values">
          <div>
            <img src="/images/site/icon-friendly.png" alt="" />
            <h3>Friendly</h3>
            <p>I consider myself a down-to-earth artist that customers can count on. My customers know I care about them. They feel seen and heard based on the decisions I make. I strive to build lasting relationships with my clients through my dedication and attention to detail.</p>
          </div>
          <div>
            <img src="/images/site/icon-quality.png" alt="" />
            <h3>Premium Materials</h3>
            <p>I don’t skimp on materials for the sake of a lower price. I buy and use only the best materials, ensuring museum quality. I paint with the finest pigments that will last for more than 100 years, and I use the best canvas, panels, and frames.</p>
          </div>
          <div>
            <img src="/images/site/icon-valuable.png" alt="" />
            <h3>Valuable</h3>
            <p>Creative and modern paintings that stand out from the crowd and are worth the investment. Timeless collections that enhance your home or office interior. Each piece is designed to bring a unique touch of elegance and sophistication to any space.</p>
          </div>
        </div>
        <p className="center" style={{ marginTop: 40, display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link className="btn" href="/pages/custom-oil-and-portrait-paintings-for-sale">Commission a custom painting risk-free</Link>
          <Link className="btn btn-outline" href="/collections/all">Shop now</Link>
        </p>
      </section>

      <section className="section wrap">
        <div className="section-head">
          <h3>Art News</h3>
          <Link href="/blogs/news">All news</Link>
        </div>
        <div className="grid grid-3">
          {news.map((n) => (
            <Link key={n.handle} href={`/blogs/news/${n.handle}`} className="card">
              <div className="media" style={{ aspectRatio: '1' }}>{n.data.image && <Image src={n.data.image} alt={n.data.imageAlt || n.title} fill sizes="(max-width: 720px) 50vw, 33vw" />}</div>
              <h3>{n.title}</h3>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
