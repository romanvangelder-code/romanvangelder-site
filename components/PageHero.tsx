export default function PageHero({ title, subtitle, image = '/images/site/page-hero.jpg' }: { title: string; subtitle?: string; image?: string }) {
  return (
    <section className="page-hero">
      <img src={image} alt="" />
      <div className="wrap">
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
    </section>
  );
}
