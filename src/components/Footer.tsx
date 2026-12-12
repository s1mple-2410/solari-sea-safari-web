import Link from 'next/link';
import { SITE } from '@/lib/site';

export default function Footer() {
  return (
    <footer className="bg-navy text-white/75">
      <div className="container-shell grid gap-12 py-20 md:grid-cols-4">
        <div>
          <p className="text-base font-bold tracking-[0.22em] text-white uppercase">Solari Sea Safari</p>
          <p className="mt-4 text-sm leading-relaxed text-white/65">{SITE.addressNote}</p>
        </div>

        <div>
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-white/45">Contact</p>
          <ul className="space-y-2.5 text-sm">
            <li>
              <a href={`tel:${SITE.phone}`} className="transition-colors hover:text-white tabular-nums">
                {SITE.phoneDisplay}
              </a>
            </li>
            <li>
              <a
                href={`https://wa.me/${SITE.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-white"
              >
                WhatsApp Concierge
              </a>
            </li>
            <li>
              <a href={`mailto:${SITE.email}`} className="transition-colors hover:text-white">
                {SITE.email}
              </a>
            </li>
            <li>
              <a
                href={SITE.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-white"
              >
                Instagram
              </a>
            </li>
          </ul>
        </div>

        <div>
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-white/45">Navigation</p>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link href="/" className="transition-colors hover:text-white">
                Home
              </Link>
            </li>
            <li>
              <Link href="/#experience" className="transition-colors hover:text-white">
                Full Day Experience
              </Link>
            </li>
            <li>
              <Link href="/contact" className="transition-colors hover:text-white">
                Contact &amp; Support
              </Link>
            </li>
            <li>
              <Link href="/checkout" className="transition-colors hover:text-white">
                Book Now — AED 500
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-white/45">Policies</p>
          <ul className="space-y-2.5 text-sm">
            <li>
              <a
                href="https://solariseasafari.ae/booking-policy"
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-white"
              >
                Cancellation Policy
              </a>
            </li>
            <li>
              <a
                href="https://solariseasafari.ae/booking-policy"
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-white"
              >
                Terms &amp; Conditions
              </a>
            </li>
            <li>
              <a
                href="https://solariseasafari.ae/booking-policy"
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-white"
              >
                Privacy Policy
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-6">
        <div className="container-shell flex flex-col justify-between gap-3 text-xs text-white/45 md:flex-row">
          <p>© {new Date().getFullYear()} Solari Sea Safari · JBR, Dubai, UAE.</p>
          <p>Full payment required to confirm · Free cancellation up to 24h before start (GST).</p>
        </div>
      </div>
    </footer>
  );
}