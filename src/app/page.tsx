import Image from 'next/image';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Faq from '@/components/Faq';
import { EXCLUSIONS, FAQS, INCLUSIONS, JOURNEY, SITE } from '@/lib/site';

export default function HomePage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TouristAttraction',
        name: SITE.name,
        description:
          'Full Day Experience at JBR, Dubai combining a coastal sea safari boat journey with beach bed access, sunset camp, buffet dinner and live evening entertainment.',
        url: SITE.url,
        telephone: SITE.phone,
        email: SITE.email,
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'JBR Beachfront, beside Sheraton Jumeirah Beach Resort',
          addressLocality: 'Dubai',
          addressCountry: 'AE',
        },
        offers: {
          '@type': 'Offer',
          name: SITE.experience.name,
          price: SITE.experience.price,
          priceCurrency: SITE.experience.currency,
          availability: 'https://schema.org/InStock',
        },
      },
      {
        '@type': 'FAQPage',
        mainEntity: FAQS.map(item => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.a,
          },
        })),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Header />
      <main>
        {/* B. FULL-SCREEN HERO — bottom-left typography */}
        <section className="relative flex min-h-screen items-end bg-navy">
          <Image
            src="/assets/dubai-coast.webp"
            alt="Solari Sea Safari coastal boat journey along Dubai JBR and the Arabian Gulf"
            fill
            priority
            className="object-cover"
            sizes="100vw"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-navy/85 via-navy/25 to-transparent"
          />
          <div className="container-shell relative pb-16 pt-36 text-white md:pb-24">
            <p className="text-xs font-medium tracking-[0.18em] text-white/75 uppercase">
              JBR · Dubai · Arabian Gulf
            </p>
            <h1 className="h-display mt-4 max-w-3xl text-4xl text-white sm:text-5xl md:text-6xl">
              Your Exclusive Escape on the Sea
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/85 md:text-lg">
              A memorable escape along Dubai&apos;s coastline, combining the beauty of the Arabian Gulf with an exceptional beachfront experience.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-x-10 gap-y-5 border-t border-white/20 pt-8">
              <div>
                <p className="text-xs font-medium tracking-[0.16em] text-white/65 uppercase">
                  {SITE.experience.name}
                </p>
                <p className="mt-1 text-2xl font-semibold text-white tabular-nums md:text-3xl">
                  AED {SITE.experience.price}{' '}
                  <span className="text-sm font-normal text-white/70">/ person</span>
                </p>
              </div>

              <Link href="/checkout" className="btn-ocean">
                Book Your Experience
              </Link>
            </div>
          </div>
        </section>

        {/* C. EXPERIENCE INTRODUCTION */}
        <section id="experience" className="section-pad bg-white">
          <div className="container-shell grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <div className="relative aspect-[4/3] bg-mist">
              <Image
                src="/assets/intro-beach-escape.webp"
                alt="Luxury sunbeds and cream beach umbrellas on JBR beachfront facing the Arabian Gulf"
                fill
                className="object-cover"
                sizes="(max-width:1024px) 100vw, 50vw"
              />
            </div>
            <div>
              <p className="kicker">The Full Day Experience</p>
              <h2 className="h-display mt-3 text-3xl text-navy md:text-4xl">
                One day. Sea, shore and an evening you&apos;ll keep.
              </h2>
              <p className="mt-5 text-base leading-relaxed text-navy/70">
                Arrive at JBR to your beach bed and umbrella. Cruise the coastline as the skyline opens up, return to the camp as daylight softens, gather for a buffet dinner — and stay as drummers, dancers and fire performers close the evening under the lights.
              </p>
              <p className="mt-4 text-sm text-navy/55">
                {SITE.scheduleNote}
              </p>
              <div className="mt-8">
                <Link href="/checkout" className="btn-outline-dark">
                  Reserve — AED {SITE.experience.price}
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* D. WHAT'S INCLUDED */}
        <section className="section-pad bg-mist">
          <div className="container-shell grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
            <div>
              <p className="kicker">What&apos;s Included</p>
              <h2 className="h-display mt-3 text-3xl text-navy md:text-4xl">
                Everything in one price
              </h2>
              <p className="mt-4 text-base text-navy/70">
                <span className="font-semibold text-navy tabular-nums">AED {SITE.experience.price}</span> per person, confirmed online upon verified payment.
              </p>
            </div>

            <div>
              <ul className="divide-y divide-navy/10 border-y border-navy/10">
                {INCLUSIONS.map((item, idx) => (
                  <li key={item} className="flex items-baseline gap-5 py-4 text-base text-navy">
                    <span className="text-xs font-semibold text-ocean tabular-nums">
                      0{idx + 1}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-5 space-y-1.5 text-sm text-navy/60">
                {EXCLUSIONS.map(note => (
                  <p key={note}>Not included: {note}</p>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* E. THE JOURNEY — clean, to-the-point chapters matching the original flow */}
        <section className="section-pad bg-white">
          <div className="container-shell">
            <div className="max-w-2xl">
              <p className="kicker">The Journey</p>
              <h2 className="h-display mt-3 text-3xl text-navy md:text-4xl">
                From the first sea breeze to the last light
              </h2>
            </div>

            <div className="mt-14 space-y-16 md:space-y-20">
              {JOURNEY.map((step, i) => (
                <div
                  key={step.n}
                  className={`grid items-center gap-10 lg:grid-cols-2 lg:gap-16 ${
                    i % 2 === 1 ? 'lg:[&>*:first-child]:order-2' : ''
                  }`}
                >
                  <div className="relative aspect-[16/10] bg-mist">
                    <Image
                      src={step.img}
                      alt={step.alt}
                      fill
                      className="object-cover"
                      sizes="(max-width:1024px) 100vw, 50vw"
                    />
                  </div>
                  <div className={i % 2 === 1 ? 'lg:pr-10' : 'lg:pl-10'}>
                    <p className="text-xs font-semibold tracking-[0.16em] text-ocean tabular-nums">
                      {step.n}
                    </p>
                    <h3 className="h-display mt-2 text-2xl text-navy md:text-3xl">
                      {step.title}
                    </h3>
                    <p className="mt-4 text-base leading-relaxed text-navy/70">
                      {step.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* F. LOCATION */}
        <section className="section-pad bg-navy text-white">
          <div className="container-shell grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] text-white/55 uppercase">
                Location
              </p>
              <h2 className="h-display mt-3 text-3xl text-white md:text-4xl">
                Right here, on JBR
              </h2>
              <p className="mt-5 text-base leading-relaxed text-white/75">
                {SITE.addressNote} {SITE.meetingPointNote}
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SITE.mapQuery)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ocean"
                >
                  Get Directions
                </a>
                <a href={`tel:${SITE.phone}`} className="btn-outline-light tabular-nums">
                  {SITE.phoneDisplay}
                </a>
              </div>
            </div>

            <div className="overflow-hidden border border-white/15 bg-navy">
              <iframe
                title="Solari Sea Safari location — JBR Dubai"
                src={`https://www.google.com/maps?q=${encodeURIComponent(SITE.mapQuery)}&output=embed`}
                className="h-[340px] w-full border-0"
                loading="lazy"
              />
            </div>
          </div>
        </section>

        {/* G. PHOTOGRAPHY — few, large curated images */}
        <section className="section-pad bg-white">
          <div className="container-shell">
            <div className="grid gap-6 md:grid-cols-3">
              {[
                {
                  src: '/assets/solari-evening.webp',
                  alt: 'Solari beach camp glowing softly after dark at JBR Dubai',
                },
                {
                  src: '/assets/solari-drummer.webp',
                  alt: 'Live drummer performing at the Solari Sea Safari evening beach camp',
                },
                {
                  src: '/assets/solari-fire-show.webp',
                  alt: 'Fire performer during the evening entertainment show at Solari Sea Safari',
                },
              ].map(photo => (
                <div key={photo.src} className="relative aspect-[3/4] bg-mist">
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    className="object-cover"
                    sizes="(max-width:768px) 100vw, 33vw"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* H. FREQUENTLY ASKED QUESTIONS */}
        <section id="faq" className="section-pad bg-mist">
          <div className="container-shell grid gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
            <div>
              <p className="kicker">Good to Know</p>
              <h2 className="h-display mt-3 text-3xl text-navy md:text-4xl">
                Questions, answered
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-navy/65">
                Need help before booking? Message us on{' '}
                <a href={`https://wa.me/${SITE.whatsapp}`} className="font-medium text-ocean hover:underline">
                  WhatsApp
                </a>{' '}
                or visit{' '}
                <Link href="/contact" className="font-medium text-ocean hover:underline">
                  Contact &amp; Support
                </Link>
                .
              </p>
            </div>
            <Faq />
          </div>
        </section>

        {/* I. FINAL BOOKING SECTION */}
        <section className="relative flex min-h-[68vh] items-center justify-center bg-navy text-center text-white">
          <Image
            src="/assets/solari-evening.webp"
            alt="Solari Sea Safari evening camp at JBR Dubai"
            fill
            className="object-cover"
            sizes="100vw"
          />
          <div aria-hidden="true" className="absolute inset-0 bg-navy/65" />
          <div className="container-shell relative py-20">
            <h2 className="h-display mx-auto max-w-2xl text-4xl text-white md:text-6xl">
              Your Sea Escape Awaits.
            </h2>
            <p className="mt-4 text-base text-white/85 tabular-nums md:text-lg">
              {SITE.experience.name} · AED {SITE.experience.price} per person · Instant confirmation
            </p>
            <div className="mt-9">
              <Link href="/checkout" className="btn-ocean">
                Book Now
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}