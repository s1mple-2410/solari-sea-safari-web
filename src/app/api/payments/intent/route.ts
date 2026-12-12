import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getStripe } from '@/lib/stripe';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const ref = body?.ref ? String(body.ref) : '';
  if (!ref) {
    return NextResponse.json({ error: 'Booking reference is required.' }, { status: 400 });
  }

  const booking = await prisma.booking.findUnique({ where: { ref } });
  if (!booking) {
    return NextResponse.json({ error: 'Booking not found.' }, { status: 404 });
  }

  if (booking.status === 'CONFIRMED') {
    return NextResponse.json({ error: 'This booking is already confirmed.' }, { status: 409 });
  }

  const stripe = getStripe();
  if (!stripe) {
    return NextResponse.json(
      {
        code: 'PAYMENT_NOT_CONFIGURED',
        error:
          'Online payment gateway is not configured yet. Add STRIPE_SECRET_KEY and NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY to .env, or confirm this reservation directly via WhatsApp.',
        bookingRef: booking.ref,
      },
      { status: 503 }
    );
  }

  const intent = await stripe.paymentIntents.create({
    amount: booking.totalAmount * 100, // AED fils
    currency: booking.currency.toLowerCase(),
    metadata: { bookingRef: booking.ref, bookingId: booking.id },
    receipt_email: booking.email,
  });

  await prisma.booking.update({
    where: { id: booking.id },
    data: { paymentIntentId: intent.id },
  });

  return NextResponse.json({
    clientSecret: intent.client_secret,
    paymentIntentId: intent.id,
    booking: {
      ref: booking.ref,
      total: booking.totalAmount,
      currency: booking.currency,
    },
  });
}
