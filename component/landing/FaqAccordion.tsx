// component/landing/FaqAccordion.tsx
// The questions as an accordion: one open at a time (the first to start), opening and closing
// smoothly (grid-template-rows), the + turning into ×. A closed answer is inert, so it is out
// of the tab order and of the accessibility tree.
'use client';

import { useState } from 'react';

type Item = { id: string; q: string; a: string };

export default function FaqAccordion({ items }: { items: Item[] }) {
  const [open, setOpen] = useState<string | null>(items[0]?.id ?? null);

  return (
    <div className="faq-list">
      {items.map((item) => {
        const isOpen = open === item.id;
        return (
          <div key={item.id} data-reveal="rise" data-open={isOpen ? '' : undefined} className="faq-item">
            <h3>
              <button
                type="button"
                id={`faq-q-${item.id}`}
                aria-expanded={isOpen}
                aria-controls={`faq-a-${item.id}`}
                onClick={() => setOpen(isOpen ? null : item.id)}
                className="faq-q"
              >
                <span>{item.q}</span>
                <span aria-hidden="true" className="faq-icon" />
              </button>
            </h3>
            <div
              id={`faq-a-${item.id}`}
              role="region"
              aria-labelledby={`faq-q-${item.id}`}
              inert={!isOpen}
              className="faq-a"
            >
              <div className="faq-a-inner">
                <p className="lp-text max-w-[62ch] pb-6">{item.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
