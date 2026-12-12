import type { Metadata } from 'next';
import { Manrope } from 'next/font/google';
import './globals.css';
import { SITE } from '@/lib/site';

const manrope = Manrope({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-manrope',
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Solari Sea Safari Dubai — Full Day JBR Beach & Boat Experience',
    template: '%s | Solari Sea Safari Dubai',
  },
  description:
    'Book the Solari Sea Safari Full Day Experience at JBR, Dubai for AED 500. Coastal boat journey, beach bed access, BBQ buffet dinner and live evening entertainment.',
  keywords: [
    'Solari Sea Safari Dubai',
    'Sea Safari Dubai',
    'Dubai yacht and boat experiences',
    'JBR sea experiences',
    'Dubai beach camp experience',
    'Full Day Experience AED 500',
  ],
  openGraph: {
    type: 'website',
    siteName: SITE.name,
    title: 'Solari Sea Safari Dubai — Full Day JBR Beach & Boat Experience',
    description:
      'Coastal sea safari boat journey, reserved JBR beach bed, sunset camp, buffet dinner and live fire & percussion show for AED 500 per person.',
    images: [
      {
        url: '/assets/dubai-coast.webp',
        width: 1600,
        height: 900,
        alt: 'Solari Sea Safari coastal boat journey along Dubai JBR',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Solari Sea Safari Dubai — Full Day Experience (AED 500)',
    description:
      'An exclusive sea and beachfront escape at JBR, Dubai. Book the Full Day Experience online for AED 500.',
    images: ['/assets/dubai-coast.webp'],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={manrope.variable}>
      <body>{children}</body>
    </html>
  );
}
