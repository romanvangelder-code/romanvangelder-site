'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { menu } from '@/lib/site';
import { CartButton } from './Cart';

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const path = usePathname();
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 4);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => { setOpen(false); }, [path]);
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; }, [open]);
  const isActive = (m: (typeof menu)[number]) =>
    m.url === '/' ? path === '/' : path === m.url || path.startsWith(m.url + '/') || !!m.items?.some((s) => path === s.url) || (m.url === '/collections/all' && path.startsWith('/products/'));
  return (
    <header className={`header ${scrolled ? 'scrolled' : ''}`}>
      <div className="wrap header-inner">
        <button className="icon-btn menu-toggle" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M6 6l12 12M18 6 6 18" /></svg>
          ) : (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 7h18M3 12h18M3 17h18" /></svg>
          )}
        </button>
        <Link href="/" className="logo" aria-label="Roman van Gelder Fine Art, home">
          <img src="/images/site/logo.png" alt="Roman van Gelder Fine Art" width={58} height={40} />
        </Link>
        <nav aria-label="Main menu">
          <ul className={`nav ${open ? 'open' : ''}`}>
            {menu.map((m) => (
              <li key={m.url}>
                <Link href={m.url} aria-current={isActive(m) ? 'page' : undefined}>{m.title}</Link>
                {m.items && (
                  <ul className="sub">
                    {m.items.map((s) => (
                      <li key={s.url}><Link href={s.url}>{s.title}</Link></li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </nav>
        <div className="header-icons">
          <Link className="icon-btn" href="/search" aria-label="Search">
            <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          </Link>
          <CartButton />
        </div>
      </div>
    </header>
  );
}
