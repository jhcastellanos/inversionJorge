'use client';

import { useState } from 'react';
import type { LandingFaq } from '../../lib/platformLandingPromotion';

export default function LandingFaqAccordion({ items }: { items: LandingFaq[] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <ul className="space-y-2">
      {items.map((item, i) => {
        const isOpen = open === i;
        return (
          <li key={item.q} className="rounded-xl border ventic-border ventic-surface overflow-hidden">
            <button
              type="button"
              className="w-full text-left px-4 sm:px-5 py-4 flex justify-between gap-3 font-semibold text-sm ventic-text"
              onClick={() => setOpen(isOpen ? null : i)}
            >
              {item.q}
              <span className="ventic-muted shrink-0">{isOpen ? '−' : '+'}</span>
            </button>
            {isOpen && (
              <p className="px-4 sm:px-5 pb-4 text-sm ventic-muted leading-relaxed border-t ventic-border pt-3">
                {item.a}
              </p>
            )}
          </li>
        );
      })}
    </ul>
  );
}