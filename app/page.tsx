import Link from 'next/link';
import Image from 'next/image';
import { getArtworks } from '@/lib/content';
import ArtworkCard from '@/components/ArtworkCard';
import Carousel from '@/components/Carousel';
import Reviews from '@/components/Reviews';
import NewsSlider from '@/components/NewsSlider';
import CollectionsSlider from '@/components/CollectionsSlider';

export default function Home() {
  const featured = getArtworks()
    .filter((a) => a.featured)
    .sort((a, b) => (a.status === b.status ? (b.added || '').localeCompare(a.added || '') : a.status === 'available' ? -1 : 1));
  return (
    <>
      <section className="hero">
        <Image className="bg" src="/images/site/hero.jpg" alt="Paintings by Roman van Gelder on exhibition at the Hoeksche Waard Town Hall" fill preload fetchPriority="high" sizes="100vw" />
        <div className="wrap">
          <h1>Original Fine Art Paintings by Dutch Artist Roman van Gelder</h1>
          <p>Discover Unique, Hand-Painted Artworks Inspired by Nature, Life &amp; Emotion</p>
          <Link className="btn" href="/collections/all">View paintings</Link>
        </div>
      </section>

      <section className="wrap welcome">
        <img src="/images/site/logo.png" alt="" loading="lazy" />
        <h2>Welcome to Roman van Gelder Fine Art</h2>
        <hr />
      </section>

      <section className="wrap" style={{ paddingBottom: 'var(--section-space)' }}>
        <Carousel label="Featured paintings" perView={4}>
          {featured.map((a, i) => <ArtworkCard key={a.handle} a={a} eager={i < 4} sizes="(max-width: 640px) 62vw, (max-width: 900px) 44vw, 25vw" />)}
        </Carousel>
        <p className="center" style={{ marginTop: 'var(--title-space)' }}><Link className="btn" href="/collections/all">View all paintings</Link></p>
      </section>

      <section className="band split">
        <div className="text">
          <h3>Painting Everlasting Memories</h3>
          <p>
            Driven by my own desire to hold onto precious memories, I paint everlasting natural beauty with museum-quality precision, creating art that
            invites the free-spirited, design-conscious collector to relive their own moments of wonder, find solace, and appreciate life’s fleeting
            beauty, leaving behind a legacy of cherished moments for generations to come.
          </p>
          <Link className="btn" href="/pages/about-me">My Personal Story</Link>
          <img className="sig" src="/images/site/logo.png" alt="Signature of Roman van Gelder" loading="lazy" />
        </div>
        <Link href="/pages/about-me" className="photo">
          <Image src="/images/site/roman-knokke.jpg" alt="Roman van Gelder with his paintings at the Artist Meeting in the Grand Casino Knokke" fill sizes="(max-width: 800px) 100vw, 50vw" style={{ objectPosition: '60% 40%' }} />
        </Link>
      </section>

      <CollectionsSlider />

      <section className="band photo-band section center">
        <Image className="bg" src="/images/site/page-hero.jpg" alt="" fill sizes="100vw" />
        <div className="wrap">
          <img src="/images/site/alzheimer.svg" alt="Alzheimer Nederland" loading="lazy" style={{ width: 90, margin: '0 auto 16px' }} />
          <p style={{ margin: 0 }}><strong>For every painting sold, 2% will be donated to the <a href="https://www.alzheimer-nederland.nl/">Alzheimer Foundation</a>, turning my art into a force for hope.</strong></p>
        </div>
      </section>

      <section className="wrap section">
        <h2 className="center">My Artist Values</h2>
        <div className="values">
          <div>
            <img className="ico" src="/images/site/icon-friendly.png" alt="" loading="lazy" />
            <h3>Friendly</h3>
            <p>I consider myself a down-to-earth artist that customers can count on. My customers know I care about them. They feel seen and heard based on the decisions I make. I strive to build lasting relationships with my clients through my dedication and attention to detail.</p>
          </div>
          <div>
            <img className="ico" src="/images/site/icon-quality.png" alt="" loading="lazy" />
            <h3>Premium Materials</h3>
            <p>I don’t skimp on materials for the sake of a lower price. I buy and use only the best materials, ensuring museum quality. I paint with the finest pigments that will last for more than 100 years, and I use the best canvas, panels, and frames.</p>
          </div>
          <div>
            <img className="ico" src="/images/site/icon-valuable.png" alt="" loading="lazy" />
            <h3>Valuable</h3>
            <p>Creative and modern paintings that stand out from the crowd and are worth the investment. Timeless collections that enhance your home or office interior. Each piece is designed to bring a unique touch of elegance and sophistication to any space.</p>
          </div>
        </div>
      </section>

      <section className="band photo-band center" style={{ paddingBlock: 28 }}>
        <Image className="bg" src="/images/site/page-hero.jpg" alt="" fill sizes="100vw" />
        <Link className="btn" href="/pages/custom-oil-and-portrait-paintings-for-sale">Commission a custom painting risk-free</Link>
      </section>

      <Reviews />
      <NewsSlider />
    </>
  );
}
