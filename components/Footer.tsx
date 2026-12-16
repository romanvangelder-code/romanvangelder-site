import Link from 'next/link';
import { site } from '@/lib/site';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <img src="/images/site/logo-white.png" alt="Roman van Gelder Fine Art" width={90} height={62} style={{ width: 90, marginBottom: 16 }} />
            <p style={{ maxWidth: 380, color: '#ccc' }}>
              Original, hand-painted fine art by Dutch artist Roman van Gelder from Oud-Beijerland, the Netherlands. {site.charity}
            </p>
            <p><a href={`mailto:${site.email}`}>{site.email}</a></p>
          </div>
          <div>
            <h2>Shop</h2>
            <ul>
              <li><Link href="/collections/all">Art for sale</Link></li>
              <li><Link href="/pages/collections">Collections</Link></li>
              <li><Link href="/pages/custom-oil-and-portrait-paintings-for-sale">Commissions</Link></li>
              <li><Link href="/pages/custom-pet-portraits-from-photos">Pet portraits</Link></li>
              <li><Link href="/search">Search</Link></li>
            </ul>
          </div>
          <div>
            <h2>About</h2>
            <ul>
              <li><Link href="/pages/about-me-details">Artist Bio</Link></li>
              <li><Link href="/pages/about-me">Artist Statement</Link></li>
              <li><Link href="/pages/faq">FAQ</Link></li>
              <li><Link href="/blogs/news">Art News</Link></li>
              <li><Link href="/pages/contact">Contact</Link></li>
            </ul>
          </div>
          <div>
            <h2>Follow</h2>
            <ul>
              {Object.entries(site.social).map(([name, url]) => (
                <li key={name}><a href={url} rel="me noopener" target="_blank">{name}</a></li>
              ))}
            </ul>
          </div>
        </div>
        <div className="legal">
          © {new Date().getFullYear()} {site.name} ·{' '}
          <Link href="/policies/privacy-policy">Privacy policy</Link> ·{' '}
          <Link href="/policies/refund-policy">Refund policy</Link> ·{' '}
          <Link href="/policies/terms-of-service">Terms of service</Link> ·{' '}
          <Link href="/policies/shipping-policy">Shipping policy</Link> ·{' '}
          <Link href="/policies/contact-information">Contact information</Link>
        </div>
      </div>
    </footer>
  );
}
