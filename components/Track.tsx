'use client';
import { useEffect } from 'react';
import { trackItems, type GaItem } from '@/lib/analytics';

// Verstuurt één keer een e-commerce-event zodra de pagina zichtbaar is.
// Met `once` wordt het event per sleutel maar één keer ooit verstuurd (bijv. een aankoop bij herladen).
export default function Track({ event, items, extra, once }: { event: string; items: GaItem[]; extra?: Record<string, unknown>; once?: string }) {
  useEffect(() => {
    if (once) {
      const key = `rvg-tracked-${once}`;
      try {
        if (localStorage.getItem(key)) return;
        localStorage.setItem(key, '1');
      } catch {}
    }
    trackItems(event, items, extra);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
