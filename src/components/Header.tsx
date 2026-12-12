'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Menu, X } from 'lucide-react';

const links = [
  { href: '/', label: 'Home' },
  { href: '/#experience', label: 'Experience' },
  { href: '/contact', label: 'Contact & Support' },
];

export default function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-navy/10 bg-white text-navy">
      <div className="container-shell flex h-16 items-center justify-between gap-8 md:h-20">
        <Link
          href="/"
          onClick={() => setOpen(false)}
          className="shrink-0 whitespace-nowrap text-base font-bold tracking-[0.22em] text-navy uppercase md:text-lg"
        >
          Solari Sea Safari
        </Link>

        <nav aria-label="Primary Navigation" className="hidden items-center gap-8 md:flex">
          {links.map(l => (
            <Link
              key={l.href}
              href={l.href}
              className="shrink-0 whitespace-nowrap text-sm font-medium text-navy/75 underline-offset-4 transition-colors hover:text-navy hover:underline"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          <Link
            href="/checkout"
            className="hidden shrink-0 whitespace-nowrap bg-ocean px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-ocean-dark md:inline-flex"
          >
            Book Now
          </Link>
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center text-navy md:hidden"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav aria-label="Mobile Navigation" className="container-shell flex flex-col gap-1 border-t border-navy/10 bg-white py-4 md:hidden">
          {links.map(l => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="py-3 text-sm font-medium text-navy/85 hover:text-navy"
            >
              {l.label}
            </Link>
          ))}
          <Link
            href="/checkout"
            onClick={() => setOpen(false)}
            className="mt-2 bg-ocean px-6 py-3.5 text-center text-sm font-semibold text-white transition-colors hover:bg-ocean-dark"
          >
            Book Now — AED 500
          </Link>
        </nav>
      )}
    </header>
  );
}