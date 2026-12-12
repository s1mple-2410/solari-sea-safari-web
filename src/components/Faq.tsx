'use client';

import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { FAQS } from '@/lib/site';

export default function Faq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="divide-y divide-navy/10 border-y border-navy/10">
      {FAQS.map((f, i) => {
        const isOpen = open === i;
        return (
          <div key={f.q}>
            <button
              type="button"
              onClick={() => setOpen(isOpen ? null : i)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-6 py-5 text-left transition-colors hover:text-ocean focus-visible:outline focus-visible:outline-2 focus-visible:outline-ocean"
            >
              <span className="text-base font-medium text-navy">{f.q}</span>
              <span className="shrink-0 text-ocean" aria-hidden="true">
                {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              </span>
            </button>
            {isOpen && (
              <p className="pb-6 pr-8 text-sm leading-relaxed text-navy/70">{f.a}</p>
            )}
          </div>
        );
      })}
    </div>
  );
}