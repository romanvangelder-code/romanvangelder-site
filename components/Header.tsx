'use client';
import Link from 'next/link';
import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { menu } from '@/lib/site';
import { CartButton } from './Cart';

export default function Header() {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  return (
    <header className="header">
      <div className="wrap header-inner">
        <Link href="/" className="logo" aria-label="Roman van Gelder Fine Art, home">
          <img src="/images/site/logo.png" alt="Roman van Gelder Fine Art" width={52} height={36} />
        </Link>
        <nav aria-label="Main menu" style={{ flex: 1 }}>
          <ul className={`nav ${open ? 'open' : ''}`} onClick={() => setOpen(false)}>
            {menu.map((m) => (
              <li key={m.url}>
                <Link href={m.url} aria-current={path === m.url ? 'page' : undefined}>{m.title}</Link>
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
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          </Link>
          <CartButton />
          <button className="icon-btn menu-toggle" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 6h18M3 12h18M3 18h18" /></svg>
          </button>
        </div>
      </div>
    </header>
  );
}
