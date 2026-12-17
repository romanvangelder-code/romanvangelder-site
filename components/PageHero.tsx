import Image from 'next/image';

export default function PageHero({ title, subtitle, image = '/images/site/page-hero.jpg' }: { title: string; subtitle?: string; image?: string }) {
  return (
    <section className="page-hero">
      <Image src={image} alt="" fill preload fetchPriority="high" sizes="100vw" />
      <div className="wrap">
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
    </section>
  );
}
