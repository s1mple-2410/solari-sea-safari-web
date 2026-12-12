'use client';

import { useState } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { SITE } from '@/lib/site';

type EnquiryTab = 'GENERAL' | 'BOOKING' | 'COMPLAINT';

const TABS: { id: EnquiryTab; label: string; subtitle: string; placeholder: string }[] = [
  {
    id: 'GENERAL',
    label: 'General Enquiry',
    subtitle: 'Questions about inclusions, group visits, dietary requests or directions.',
    placeholder: 'Tell us how our JBR beachfront team can help...',
  },
  {
    id: 'BOOKING',
    label: 'Booking Enquiry',
    subtitle: 'Check existing reservations, request a 24h+ complimentary date change or confirm check-in.',
    placeholder: 'Share your preferred new date, guest changes or check-in question...',
  },
  {
    id: 'COMPLAINT',
    label: 'Report an Issue',
    subtitle: 'Report an issue with a booking, payment or on-site experience for priority review.',
    placeholder: 'Describe the issue and relevant booking details so our operations team can assist...',
  },
];

export default function ContactPage() {
  const [type, setType] = useState<EnquiryTab>('GENERAL');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [bookingRef, setBookingRef] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [sentId, setSentId] = useState<string | null>(null);

  const activeTab = TABS.find(t => t.id === type) ?? TABS[0];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('Please complete your name, email address, and message.');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (type !== 'GENERAL' && !bookingRef.trim()) {
      setError('Please provide your booking reference (e.g. SOL-XXXXXX) or N/A if not yet issued.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type,
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          bookingRef: bookingRef.trim(),
          message: message.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not submit your enquiry.');
        return;
      }
      setSentId(data.enquiry?.id || 'received');
    } catch {
      setError('Network error while sending enquiry. Please contact us via WhatsApp or phone.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <Header />
      <main className="pt-16 md:pt-20">
        <section className="bg-navy py-16 text-white md:py-24">
          <div className="container-shell">
            <p className="text-xs font-semibold tracking-[0.18em] text-white/60 uppercase">
              Guest Concierge · JBR, Dubai
            </p>
            <h1 className="h-display mt-3 text-4xl text-white md:text-5xl">
              Contact &amp; Support
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/75">
              Reach the Solari Sea Safari team for reservation questions, complimentary 24-hour date changes, dietary notes or post-visit support.
            </p>
          </div>
        </section>

        <section className="section-pad bg-mist">
          <div className="container-shell grid gap-12 lg:grid-cols-[0.9fr_1.35fr] lg:gap-16">
            <div className="space-y-8">
              <div>
                <p className="kicker">Verified Channels</p>
                <h2 className="h-display mt-3 text-3xl text-navy">Direct support</h2>
              </div>

              <dl className="divide-y divide-navy/10 border-y border-navy/10 text-sm">
                <div className="py-5">
                  <dt className="text-xs font-semibold tracking-[0.14em] text-navy/55 uppercase">
                    Phone &amp; Direct Support
                  </dt>
                  <dd className="mt-1.5">
                    <a
                      href={`tel:${SITE.phone}`}
                      className="text-base font-semibold text-navy transition-colors hover:text-ocean tabular-nums"
                    >
                      {SITE.phoneDisplay}
                    </a>
                  </dd>
                </div>

                <div className="py-5">
                  <dt className="text-xs font-semibold tracking-[0.14em] text-navy/55 uppercase">
                    WhatsApp Reservations &amp; Cancellations
                  </dt>
                  <dd className="mt-1.5">
                    <a
                      href={`https://wa.me/${SITE.whatsapp}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-base font-semibold text-ocean hover:underline"
                    >
                      Message +971 50 826 2185 on WhatsApp
                    </a>
                  </dd>
                </div>

                <div className="py-5">
                  <dt className="text-xs font-semibold tracking-[0.14em] text-navy/55 uppercase">
                    Official Email
                  </dt>
                  <dd className="mt-1.5 space-y-1">
                    <div>
                      <a href={`mailto:${SITE.email}`} className="text-base font-medium text-navy hover:text-ocean">
                        {SITE.email}
                      </a>
                    </div>
                    <div>
                      <a href={`mailto:${SITE.marketingEmail}`} className="text-xs text-navy/60 hover:text-ocean">
                        Partnerships: {SITE.marketingEmail}
                      </a>
                    </div>
                  </dd>
                </div>

                <div className="py-5">
                  <dt className="text-xs font-semibold tracking-[0.14em] text-navy/55 uppercase">
                    Business Location
                  </dt>
                  <dd className="mt-1.5 leading-relaxed text-navy/75">
                    {SITE.addressNote}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="border border-navy/10 bg-white p-8 md:p-10">
              {sentId ? (
                <div className="space-y-5">
                  <p className="kicker">Enquiry Recorded</p>
                  <h2 className="h-display text-3xl text-navy">Thank you, {name}.</h2>
                  <p className="text-base leading-relaxed text-navy/70">
                    Your {activeTab.label.toLowerCase()} has been saved and routed to our JBR guest operations team. We will reply to <span className="font-medium text-navy">{email}</span> shortly.
                  </p>
                  <p className="text-xs text-navy/55 tabular-nums">Reference ID: {sentId}</p>
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSentId(null);
                        setMessage('');
                        setBookingRef('');
                      }}
                      className="btn-outline-dark"
                    >
                      Submit Another Enquiry
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                  <div>
                    <p className="kicker">Online Desk</p>
                    <h2 className="h-display mt-2 text-2xl text-navy">Choose enquiry type</h2>
                  </div>

                  <div className="grid grid-cols-1 gap-2 bg-mist p-1.5 sm:grid-cols-3" role="tablist" aria-label="Enquiry form type">
                    {TABS.map(tab => {
                      const active = type === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => {
                            setType(tab.id);
                            setError('');
                          }}
                          className={`px-3 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                            active
                              ? 'bg-white text-navy shadow-sm'
                              : 'text-navy/65 hover:text-navy'
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  <p className="text-sm text-navy/65">{activeTab.subtitle}</p>

                  {error && (
                    <div role="alert" className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                      {error}
                    </div>
                  )}

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="c-name" className="block text-xs font-semibold tracking-[0.12em] text-navy/75 uppercase">
                        Full Name *
                      </label>
                      <input
                        id="c-name"
                        type="text"
                        required
                        value={name}
                        onChange={e => setName(e.target.value)}
                        placeholder="Your full name"
                        className="mt-2 w-full border border-navy/20 px-4 py-3 text-sm text-navy focus:border-ocean focus:outline-none"
                      />
                    </div>

                    <div>
                      <label htmlFor="c-email" className="block text-xs font-semibold tracking-[0.12em] text-navy/75 uppercase">
                        Email Address *
                      </label>
                      <input
                        id="c-email"
                        type="email"
                        required
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="mt-2 w-full border border-navy/20 px-4 py-3 text-sm text-navy focus:border-ocean focus:outline-none"
                      />
                    </div>

                    <div>
                      <label htmlFor="c-phone" className="block text-xs font-semibold tracking-[0.12em] text-navy/75 uppercase">
                        Phone / WhatsApp
                      </label>
                      <input
                        id="c-phone"
                        type="tel"
                        value={phone}
                        onChange={e => setPhone(e.target.value)}
                        placeholder="+971 50 000 0000"
                        className="mt-2 w-full border border-navy/20 px-4 py-3 text-sm text-navy tabular-nums focus:border-ocean focus:outline-none"
                      />
                    </div>

                    <div>
                      <label htmlFor="c-ref" className="block text-xs font-semibold tracking-[0.12em] text-navy/75 uppercase">
                        Booking Reference {type === 'GENERAL' ? '(Optional)' : '*'}
                      </label>
                      <input
                        id="c-ref"
                        type="text"
                        required={type !== 'GENERAL'}
                        value={bookingRef}
                        onChange={e => setBookingRef(e.target.value)}
                        placeholder="SOL-XXXXXX"
                        className="mt-2 w-full border border-navy/20 px-4 py-3 text-sm text-navy tabular-nums focus:border-ocean focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="c-message" className="block text-xs font-semibold tracking-[0.12em] text-navy/75 uppercase">
                      Message *
                    </label>
                    <textarea
                      id="c-message"
                      rows={5}
                      required
                      value={message}
                      onChange={e => setMessage(e.target.value)}
                      placeholder={activeTab.placeholder}
                      className="mt-2 w-full border border-navy/20 px-4 py-3 text-sm text-navy focus:border-ocean focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-ocean disabled:opacity-60"
                  >
                    {submitting ? 'Submitting...' : `Send ${activeTab.label}`}
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
