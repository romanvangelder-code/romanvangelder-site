import Link from 'next/link';
import { site } from '@/lib/site';
import NewsletterForm from './NewsletterForm';

const icons: Record<string, React.ReactNode> = {
  Facebook: <path d="M14 8h2V5h-2.5C11 5 10 6.6 10 8.6V10H8v3h2v7h3v-7h2.4l.6-3h-3V8.8c0-.5.3-.8 1-.8Z" />,
  Instagram: <><rect x="4" y="4" width="16" height="16" rx="5" fill="none" stroke="currentColor" strokeWidth="1.8" /><circle cx="12" cy="12" r="3.6" fill="none" stroke="currentColor" strokeWidth="1.8" /><circle cx="17" cy="7" r="1" /></>,
  YouTube: <path d="M21 8.2a2.6 2.6 0 0 0-1.8-1.8C17.6 6 12 6 12 6s-5.6 0-7.2.4A2.6 2.6 0 0 0 3 8.2 27 27 0 0 0 2.6 12 27 27 0 0 0 3 15.8a2.6 2.6 0 0 0 1.8 1.8C6.4 18 12 18 12 18s5.6 0 7.2-.4a2.6 2.6 0 0 0 1.8-1.8 27 27 0 0 0 .4-3.8 27 27 0 0 0-.4-3.8ZM10.2 14.6V9.4L14.8 12l-4.6 2.6Z" />,
  TikTok: <path d="M16.5 3h-3v12.2a2.7 2.7 0 1 1-2.7-2.7c.3 0 .5 0 .8.1V9.5a5.8 5.8 0 1 0 4.9 5.7V9a7 7 0 0 0 4 1.3V7.2A4 4 0 0 1 16.5 3Z" />,
  Threads: <path d="M16.7 11.3c-.1 0-.2-.1-.3-.1-.2-3-1.8-4.7-4.6-4.7-1.7 0-3.1.7-3.9 2l1.5 1c.6-.9 1.5-1.1 2.4-1.1 1.6 0 2.4.8 2.7 2.3-.7-.1-1.4-.2-2.2-.2-2.3.1-3.7 1.5-3.6 3.4.1 1.8 1.7 3 3.7 2.9 2.6-.1 3.8-2.1 4-4.4.6.4 1 .9 1.2 1.5.4 1.1.4 2.8-1 4.2-1.2 1.2-2.7 1.7-4.9 1.7-2.4 0-4.2-.8-5.4-2.3-1.1-1.4-1.7-3.4-1.7-6s.6-4.6 1.7-6C7.4 4.8 9.2 4 11.6 4c2.4 0 4.3.8 5.5 2.3.6.7 1 1.6 1.3 2.7l1.8-.5c-.3-1.4-.9-2.5-1.7-3.5C17 3 14.7 2 11.6 2 8.6 2 6.3 3 4.8 4.9 3.4 6.6 2.7 9 2.7 12s.7 5.4 2.1 7.1C6.3 21 8.6 22 11.6 22c2.7 0 4.6-.7 6.2-2.3 2.1-2.1 2-4.7 1.3-6.3-.4-1-1.2-1.8-2.4-2.1Zm-4.5 4.4c-1.1.1-2-.4-2.1-1.2 0-.6.4-1.3 2.1-1.4h.6c.6 0 1.2.1 1.7.2-.2 2-1.2 2.4-2.3 2.4Z" />,
};

export default function Footer() {
  return (
    <footer>
      <div className="footer">
        <div className="wrap newsletter-row">
          <div>
            <p style={{ color: '#ccc', margin: 0 }}>Get exclusive previews of new paintings and exhibitions.</p>
            <h2 className="newsletter-title">Join our email list</h2>
          </div>
          <NewsletterForm />
        </div>
        <div className="wrap footer-grid">
          <div>
            <img src="/images/site/logo-white.png" alt="Roman van Gelder Fine Art" width={96} height={66} loading="lazy" style={{ width: 96, marginBottom: 16 }} />
            <p style={{ maxWidth: 400, color: '#ccc' }}>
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
            <h2>Policies</h2>
            <ul>
              <li><Link href="/policies/shipping-policy">Shipping</Link></li>
              <li><Link href="/policies/refund-policy">Returns</Link></li>
              <li><Link href="/policies/terms-of-service">Terms of service</Link></li>
              <li><Link href="/policies/privacy-policy">Privacy</Link></li>
              <li><Link href="/policies/contact-information">Contact information</Link></li>
            </ul>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <div className="wrap">
          <span>© {new Date().getFullYear()} {site.name}</span>
          <div className="social">
            {Object.entries(site.social).map(([name, url]) => (
              <a key={name} href={url} rel="me noopener" target="_blank" aria-label={name}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">{icons[name]}</svg>
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
