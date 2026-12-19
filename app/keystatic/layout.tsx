import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Beheer – Roman van Gelder', robots: { index: false, follow: false } };

export default function KeystaticLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="nl">
      <body>{children}</body>
    </html>
  );
}
