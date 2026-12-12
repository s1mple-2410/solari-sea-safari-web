'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { EXCLUSIONS, INCLUSIONS, SITE } from '@/lib/site';

interface SlotItem {
  id: string;
  date: string;
  time: string;
  capacity: number;
  remaining: number;
}

interface PendingBooking {
  ref: string;
  date: string;
  time: string;
  adults: number;
  children: number;
  total: number;
  currency: string;
  name: string;
  email: string;
}

const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
const stripePromise =
  publishableKey && publishableKey !== 'pk_test_...' && publishableKey.startsWith('pk_')
    ? loadStripe(publishableKey)
    : null;

const STEPS = [
  '01 Experience',
  '02 Booking Details',
  '03 Guest Details',
  '04 Payment',
  '05 Confirmation',
] as const;

function StripePaymentForm({
  booking,
  onVerified,
  onError,
}: {
  booking: PendingBooking;
  onVerified: () => void;
  onError: (msg: string) => void;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const [statusText, setStatusText] = useState<'idle' | 'processing' | 'verifying'>('idle');

  async function handlePay(e: React.FormEvent) {
    e.preventDefault();
    if (!stripe || !elements) return;

    onError('');
    setStatusText('processing');

    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      redirect: 'if_required',
    });

    if (error) {
      onError(error.message || 'Payment could not be processed.');
      setStatusText('idle');
      return;
    }

    if (!paymentIntent || paymentIntent.status !== 'succeeded') {
      onError('Payment did not complete. Please verify your card details and try again.');
      setStatusText('idle');
      return;
    }

    // Server-side verification before confirming booking
    setStatusText('verifying');
    try {
      const verifyRes = await fetch('/api/payments/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ref: booking.ref, paymentIntentId: paymentIntent.id }),
      });
      const verifyData = await verifyRes.json();
      if (!verifyRes.ok || !verifyData.confirmed) {
        onError(verifyData.error || 'Server payment verification failed.');
        setStatusText('idle');
        return;
      }
      onVerified();
    } catch {
      onError('Unable to verify payment with the server. Please contact support with your booking reference.');
      setStatusText('idle');
    }
  }

  return (
    <form onSubmit={handlePay} className="space-y-6">
      <div className="border border-navy/15 bg-white p-6">
        <PaymentElement />
      </div>
      <div className="flex items-center justify-between border-t border-navy/10 pt-4 text-sm">
        <span className="text-navy/65">Amount due</span>
        <span className="text-lg font-semibold text-navy tabular-nums">
          {booking.currency} {booking.total}
        </span>
      </div>
      <button
        type="submit"
        disabled={!stripe || statusText !== 'idle'}
        className="btn-ocean w-full disabled:opacity-60"
      >
        {statusText === 'processing'
          ? 'Authorizing Payment...'
          : statusText === 'verifying'
            ? 'Verifying Payment Server-Side...'
            : `Pay ${booking.currency} ${booking.total}`}
      </button>
    </form>
  );
}

export default function CheckoutPage() {
  const [slots, setSlots] = useState<SlotItem[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(true);
  const [selectedDate, setSelectedDate] = useState('');
  const [slotId, setSlotId] = useState('');

  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('');
  const [requests, setRequests] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [pendingBooking, setPendingBooking] = useState<PendingBooking | null>(null);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [paymentGatewayUnavailable, setPaymentGatewayUnavailable] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    fetch('/api/slots')
      .then(res => res.json())
      .then(data => {
        const list: SlotItem[] = data.slots || [];
        setSlots(list);
        if (list.length > 0) {
          setSelectedDate(list[0].date);
          setSlotId(list[0].id);
        }
      })
      .catch(() => setError('Unable to load available operating dates.'))
      .finally(() => setLoadingSlots(false));
  }, []);

  const dates = useMemo(() => Array.from(new Set(slots.map(s => s.date))), [slots]);
  const timesForDate = useMemo(() => slots.filter(s => s.date === selectedDate), [slots, selectedDate]);

  useEffect(() => {
    if (timesForDate.length > 0 && !timesForDate.some(t => t.id === slotId)) {
      setSlotId(timesForDate[0].id);
    }
  }, [timesForDate, slotId]);

  const selectedSlot = slots.find(s => s.id === slotId);
  const totalGuests = adults + children;
  const totalAmount = totalGuests * SITE.experience.price;

  const currentStep = confirmed ? 5 : pendingBooking ? 4 : 2;

  async function handleProceedToPayment(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setPaymentGatewayUnavailable(null);

    if (!slotId) {
      setError('Please select a date and check-in slot.');
      return;
    }
    if (selectedSlot && totalGuests > selectedSlot.remaining) {
      setError(`Only ${selectedSlot.remaining} spaces remain for this slot.`);
      return;
    }
    if (!name.trim() || !email.trim() || !phone.trim()) {
      setError('Please enter your full name, email address, and phone number.');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      const bookingRes = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slotId,
          adults,
          children,
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          country: country.trim(),
          requests: requests.trim(),
        }),
      });

      const bookingData = await bookingRes.json();
      if (!bookingRes.ok) {
        setError(bookingData.error || 'Could not create reservation.');
        return;
      }

      const created: PendingBooking = {
        ref: bookingData.booking.ref,
        date: bookingData.booking.date,
        time: bookingData.booking.time,
        adults: bookingData.booking.adults,
        children: bookingData.booking.children,
        total: bookingData.booking.total,
        currency: bookingData.booking.currency,
        name: name.trim(),
        email: email.trim(),
      };
      setPendingBooking(created);

      const intentRes = await fetch('/api/payments/intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ref: created.ref }),
      });

      const intentData = await intentRes.json();
      if (!intentRes.ok) {
        if (intentRes.status === 503 && intentData.code === 'PAYMENT_NOT_CONFIGURED') {
          setPaymentGatewayUnavailable(intentData.error);
          return;
        }
        setError(intentData.error || 'Unable to initialize online payment.');
        return;
      }

      if (!stripePromise) {
        setPaymentGatewayUnavailable(
          'NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY is missing in environment configuration. Please set it in .env to render the secure payment form.'
        );
        return;
      }

      setClientSecret(intentData.clientSecret);
    } catch {
      setError('Network error while preparing checkout. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <Header />
      <main className="pt-16 md:pt-20">
        <section className="bg-navy py-16 text-white md:py-20">
          <div className="container-shell">
            <p className="text-xs font-semibold tracking-[0.18em] text-white/60 uppercase">
              Online Reservations · JBR, Dubai
            </p>
            <h1 className="h-display mt-3 text-4xl text-white md:text-5xl">
              {SITE.experience.name} — AED {SITE.experience.price}
            </h1>

            <ol className="mt-8 flex flex-wrap gap-x-6 gap-y-2 border-t border-white/15 pt-6 text-xs font-medium">
              {STEPS.map((label, idx) => {
                const stepNum = idx + 1;
                const active = stepNum === currentStep;
                const done = stepNum < currentStep;
                return (
                  <li
                    key={label}
                    className={`tabular-nums ${
                      active
                        ? 'font-semibold text-white'
                        : done
                          ? 'text-ocean'
                          : 'text-white/45'
                    }`}
                  >
                    {label}
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        <section className="section-pad bg-mist">
          <div className="container-shell grid gap-12 lg:grid-cols-[1.35fr_0.85fr] lg:gap-16">
            <div className="border border-navy/10 bg-white p-8 md:p-10">
              {confirmed && pendingBooking ? (
                <div className="space-y-6">
                  <p className="kicker">Step 5 · Confirmation</p>
                  <h2 className="h-display text-3xl text-navy">
                    Booking confirmed, {pendingBooking.name}.
                  </h2>
                  <p className="text-base leading-relaxed text-navy/70">
                    Your payment has been verified server-side and your reservation is confirmed. A confirmation email has been triggered for{' '}
                    <span className="font-medium text-navy">{pendingBooking.email}</span>.
                  </p>

                  <dl className="divide-y divide-navy/10 border-y border-navy/10 text-sm">
                    <div className="flex justify-between py-3.5">
                      <dt className="text-navy/60">Booking Reference</dt>
                      <dd className="font-semibold text-navy tabular-nums">{pendingBooking.ref}</dd>
                    </div>
                    <div className="flex justify-between py-3.5">
                      <dt className="text-navy/60">Experience</dt>
                      <dd className="font-medium text-navy">{SITE.experience.name}</dd>
                    </div>
                    <div className="flex justify-between py-3.5">
                      <dt className="text-navy/60">Date &amp; Check-in</dt>
                      <dd className="font-medium text-navy tabular-nums">
                        {pendingBooking.date} · {pendingBooking.time} GST
                      </dd>
                    </div>
                    <div className="flex justify-between py-3.5">
                      <dt className="text-navy/60">Guests</dt>
                      <dd className="font-medium text-navy tabular-nums">
                        {pendingBooking.adults} adult(s)
                        {pendingBooking.children > 0 ? `, ${pendingBooking.children} child(ren)` : ''}
                      </dd>
                    </div>
                    <div className="flex justify-between py-3.5">
                      <dt className="text-navy/60">Total Paid</dt>
                      <dd className="font-semibold text-ocean tabular-nums">
                        {pendingBooking.currency} {pendingBooking.total}
                      </dd>
                    </div>
                  </dl>

                  <p className="text-sm leading-relaxed text-navy/65">
                    {SITE.addressNote} {SITE.meetingPointNote}
                  </p>

                  <div className="flex flex-wrap gap-4 pt-2">
                    <a
                      href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(
                        `Hello Solari Sea Safari, my confirmed booking reference is ${pendingBooking.ref} for ${pendingBooking.date} at ${pendingBooking.time} GST.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-ocean"
                    >
                      Confirm Meeting Pin on WhatsApp
                    </a>
                    <Link href="/" className="btn-outline-dark">
                      Return Home
                    </Link>
                  </div>
                </div>
              ) : pendingBooking ? (
                <div className="space-y-6">
                  <div>
                    <p className="kicker">Step 4 · Secure Online Payment</p>
                    <h2 className="h-display mt-2 text-3xl text-navy">Complete your payment</h2>
                    <p className="mt-2 text-sm text-navy/65 tabular-nums">
                      Reserved Reference <span className="font-semibold text-navy">{pendingBooking.ref}</span> ·{' '}
                      {pendingBooking.date} at {pendingBooking.time} GST · Status: Pending Payment
                    </p>
                  </div>

                  {error && (
                    <div role="alert" className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                      {error}
                    </div>
                  )}

                  {paymentGatewayUnavailable ? (
                    <div className="space-y-5 border border-navy/15 bg-mist p-6">
                      <p className="text-sm font-semibold text-navy">
                        Payment Gateway Configuration Required
                      </p>
                      <p className="text-sm leading-relaxed text-navy/70">
                        {paymentGatewayUnavailable}
                      </p>
                      <p className="text-xs text-navy/60 tabular-nums">
                        Your booking request has been saved locally under reference{' '}
                        <span className="font-semibold text-navy">{pendingBooking.ref}</span> with status{' '}
                        <span className="font-semibold text-navy">PENDING</span> (total {pendingBooking.currency}{' '}
                        {pendingBooking.total}). Payment is never simulated.
                      </p>
                      <div className="flex flex-wrap gap-3 pt-2">
                        <a
                          href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(
                            `Hello Solari Sea Safari, I would like to complete payment for booking ${pendingBooking.ref} (${pendingBooking.date}, ${pendingBooking.time} GST, ${pendingBooking.adults} adults, ${pendingBooking.children} children — ${pendingBooking.currency} ${pendingBooking.total}).`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-ocean"
                        >
                          Complete via WhatsApp Desk
                        </a>
                        <button
                          type="button"
                          onClick={() => {
                            setPendingBooking(null);
                            setPaymentGatewayUnavailable(null);
                          }}
                          className="btn-outline-dark"
                        >
                          Edit Booking Details
                        </button>
                      </div>
                    </div>
                  ) : clientSecret && stripePromise ? (
                    <Elements stripe={stripePromise} options={{ clientSecret }}>
                      <StripePaymentForm
                        booking={pendingBooking}
                        onVerified={() => setConfirmed(true)}
                        onError={setError}
                      />
                    </Elements>
                  ) : null}
                </div>
              ) : (
                <form onSubmit={handleProceedToPayment} className="space-y-8" noValidate>
                  <div>
                    <p className="kicker">Step 2 · Booking Details</p>
                    <h2 className="h-display mt-2 text-2xl text-navy">
                      Select date, check-in slot &amp; guests
                    </h2>
                  </div>

                  {error && (
                    <div role="alert" className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                      {error}
                    </div>
                  )}

                  {loadingSlots ? (
                    <p className="text-sm text-navy/60">Checking live operating schedule...</p>
                  ) : (
                    <div className="grid gap-6 sm:grid-cols-2">
                      <div>
                        <label htmlFor="date" className="block text-xs font-semibold tracking-[0.12em] text-navy/75 uppercase">
                          Operating Date *
                        </label>
                        <select
                          id="date"
                          value={selectedDate}
                          onChange={e => setSelectedDate(e.target.value)}
                          className="mt-2 w-full border border-navy/20 bg-white px-4 py-3 text-sm text-navy tabular-nums focus:border-ocean focus:outline-none"
                        >
                          {dates.map(d => (
                            <option key={d} value={d}>
                              {d}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label htmlFor="slot" className="block text-xs font-semibold tracking-[0.12em] text-navy/75 uppercase">
                          Check-in Time (GST) *
                        </label>
                        <select
                          id="slot"
                          value={slotId}
                          onChange={e => setSlotId(e.target.value)}
                          className="mt-2 w-full border border-navy/20 bg-white px-4 py-3 text-sm text-navy tabular-nums focus:border-ocean focus:outline-none"
                        >
                          {timesForDate.map(s => (
                            <option key={s.id} value={s.id} disabled={s.remaining === 0}>
                              {s.time} GST — {s.remaining} places left
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}

                  <div className="grid gap-6 sm:grid-cols-2">
                    <div>
                      <label htmlFor="adults" className="block text-xs font-semibold tracking-[0.12em] text-navy/75 uppercase">
                        Adults *
                      </label>
                      <input
                        id="adults"
                        type="number"
                        min={1}
                        max={20}
                        value={adults}
                        onChange={e => setAdults(Math.max(1, Math.min(20, Number(e.target.value) || 1)))}
                        className="mt-2 w-full border border-navy/20 px-4 py-3 text-sm text-navy tabular-nums focus:border-ocean focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="children" className="block text-xs font-semibold tracking-[0.12em] text-navy/75 uppercase">
                        Children (if applicable)
                      </label>
                      <input
                        id="children"
                        type="number"
                        min={0}
                        max={10}
                        value={children}
                        onChange={e => setChildren(Math.max(0, Math.min(10, Number(e.target.value) || 0)))}
                        className="mt-2 w-full border border-navy/20 px-4 py-3 text-sm text-navy tabular-nums focus:border-ocean focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="border-t border-navy/10 pt-8">
                    <p className="kicker">Step 3 · Customer Information</p>
                    <h3 className="h-display mt-2 text-2xl text-navy">Guest details</h3>

                    <div className="mt-6 grid gap-5 sm:grid-cols-2">
                      <div>
                        <label htmlFor="g-name" className="block text-xs font-semibold tracking-[0.12em] text-navy/75 uppercase">
                          Full Name *
                        </label>
                        <input
                          id="g-name"
                          type="text"
                          required
                          value={name}
                          onChange={e => setName(e.target.value)}
                          placeholder="Full name as on passport/ID"
                          className="mt-2 w-full border border-navy/20 px-4 py-3 text-sm text-navy focus:border-ocean focus:outline-none"
                        />
                      </div>

                      <div>
                        <label htmlFor="g-email" className="block text-xs font-semibold tracking-[0.12em] text-navy/75 uppercase">
                          Email Address *
                        </label>
                        <input
                          id="g-email"
                          type="email"
                          required
                          value={email}
                          onChange={e => setEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="mt-2 w-full border border-navy/20 px-4 py-3 text-sm text-navy focus:border-ocean focus:outline-none"
                        />
                      </div>

                      <div>
                        <label htmlFor="g-phone" className="block text-xs font-semibold tracking-[0.12em] text-navy/75 uppercase">
                          Phone / WhatsApp *
                        </label>
                        <input
                          id="g-phone"
                          type="tel"
                          required
                          value={phone}
                          onChange={e => setPhone(e.target.value)}
                          placeholder="+971 50 000 0000"
                          className="mt-2 w-full border border-navy/20 px-4 py-3 text-sm text-navy tabular-nums focus:border-ocean focus:outline-none"
                        />
                      </div>

                      <div>
                        <label htmlFor="g-country" className="block text-xs font-semibold tracking-[0.12em] text-navy/75 uppercase">
                          Country
                        </label>
                        <input
                          id="g-country"
                          type="text"
                          value={country}
                          onChange={e => setCountry(e.target.value)}
                          placeholder="Country of residence"
                          className="mt-2 w-full border border-navy/20 px-4 py-3 text-sm text-navy focus:border-ocean focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="mt-5">
                      <label htmlFor="g-requests" className="block text-xs font-semibold tracking-[0.12em] text-navy/75 uppercase">
                        Special Requests (Dietary Needs / Children Ages / Accessibility)
                      </label>
                      <textarea
                        id="g-requests"
                        rows={3}
                        value={requests}
                        onChange={e => setRequests(e.target.value)}
                        placeholder="Share dietary requirements, child ages or accessibility notes..."
                        className="mt-2 w-full border border-navy/20 px-4 py-3 text-sm text-navy focus:border-ocean focus:outline-none"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting || loadingSlots}
                    className="btn-ocean w-full disabled:opacity-60"
                  >
                    {submitting ? 'Reserving Slot...' : `Continue to Payment — AED ${totalAmount}`}
                  </button>
                </form>
              )}
            </div>

            <aside className="space-y-6">
              <div className="bg-navy p-8 text-white">
                <p className="text-xs font-semibold tracking-[0.18em] text-white/55 uppercase">
                  Step 1 · Experience Summary
                </p>
                <h2 className="h-display mt-2 text-2xl text-white">{SITE.experience.name}</h2>

                <dl className="mt-6 divide-y divide-white/10 border-y border-white/10 text-sm">
                  <div className="flex justify-between py-3.5">
                    <dt className="text-white/65">Rate per guest</dt>
                    <dd className="tabular-nums">AED {SITE.experience.price}</dd>
                  </div>
                  <div className="flex justify-between py-3.5">
                    <dt className="text-white/65">Guests</dt>
                    <dd className="tabular-nums">
                      {adults} adult(s){children > 0 ? `, ${children} child(ren)` : ''}
                    </dd>
                  </div>
                  {selectedSlot && (
                    <div className="flex justify-between py-3.5">
                      <dt className="text-white/65">Selected Slot</dt>
                      <dd className="tabular-nums">
                        {selectedSlot.date} · {selectedSlot.time} GST
                      </dd>
                    </div>
                  )}
                  <div className="flex justify-between py-4 text-base font-semibold">
                    <dt>Total</dt>
                    <dd className="text-white tabular-nums">AED {totalAmount}</dd>
                  </div>
                </dl>

                <p className="mt-6 text-xs font-semibold tracking-[0.14em] text-white/50 uppercase">
                  Verified Inclusions
                </p>
                <ul className="mt-3 space-y-2.5 text-sm text-white/80">
                  {INCLUSIONS.map(item => (
                    <li key={item} className="flex items-baseline gap-3">
                      <span className="text-xs text-ocean">✓</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-6 border-t border-white/10 pt-4 text-xs text-white/55 space-y-1.5">
                  {EXCLUSIONS.map(ex => (
                    <p key={ex}>Excludes: {ex}</p>
                  ))}
                </div>
              </div>

              <div className="border border-navy/10 bg-white p-6 text-sm leading-relaxed text-navy/70">
                <p className="font-semibold text-navy">Booking &amp; Cancellation Policy</p>
                <p className="mt-2">
                  Full payment online is required to confirm your reservation. Free cancellation up to 24 hours before the scheduled start time (GST); one complimentary date change is permitted with at least 24 hours notice.
                </p>
              </div>
            </aside>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
