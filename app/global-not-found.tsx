import type { Metadata } from 'next';
import './globals.css';

// Voor adressen die helemaal niet bestaan (buiten de taalmappen om).
export const metadata: Metadata = { title: 'Page not found | Roman van Gelder Fine Art', robots: { index: false } };

export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body>
        <div className="narrow section center">
          <h1>Page not found</h1>
          <p>This page does not exist (anymore). Have a look at my paintings instead.</p>
          <a className="btn" href="/collections/all">View paintings</a>
        </div>
      </body>
    </html>
  );
}
