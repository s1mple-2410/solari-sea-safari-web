import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getStripe } from '@/lib/stripe';
import { sendConfirmationEmail } from '@/lib/email';

export const dynamic = 'force-dynamic';

// POST /api/webhooks/stripe — the ONLY place a booking becomes CONFIRMED.
// Signature is verified server-side before any state changes.
export async function POST(req: NextRequest) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret) return NextResponse.json({ error: 'Stripe not configured.' }, { status: 503 });

  const payload = await req.text();
  const signature = req.headers.get('stripe-signature') || '';

  let event;
  try {
    event = stripe.webhooks.constructEvent(payload, signature, secret);
  } catch {
    return NextResponse.json({ error: 'Invalid webhook signature.' }, { status: 400 });
  }

  if (event.type === 'payment_intent.succeeded') {
    const intent = event.data.object;
    const booking = await prisma.booking.findUnique({ where: { paymentIntentId: intent.id } });
    if (booking && booking.status !== 'CONFIRMED') {
      await prisma.booking.update({ where: { id: booking.id }, data: { status: 'CONFIRMED' } });
      await sendConfirmationEmail(booking.email, {
        ref: booking.ref, name: booking.name, date: booking.date, time: booking.time,
        adults: booking.adults, children: booking.children, total: booking.totalAmount, currency: booking.currency,
      });
    }
  }

  if (event.type === 'payment_intent.payment_failed') {
    const intent = event.data.object;
    await prisma.booking.updateMany({ where: { paymentIntentId: intent.id }, data: { status: 'CANCELLED' } });
  }

  return NextResponse.json({ received: true });
}
