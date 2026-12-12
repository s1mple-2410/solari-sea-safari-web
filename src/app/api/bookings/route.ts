import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { bookingRef } from '@/lib/stripe';
import { SITE } from '@/lib/site';

export const dynamic = 'force-dynamic';

// POST /api/bookings — create a PENDING booking (payment verification happens via /api/payments/intent + /api/payments/verify or webhook)
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });

  const { slotId, adults, children, name, email, phone, country, requests } = body as Record<string, unknown>;
  const adultsN = Number(adults);
  const childrenN = Number(children || 0);

  if (!slotId || !name || !email || !phone) {
    return NextResponse.json({ error: 'Missing required fields: slotId, name, email, phone.' }, { status: 400 });
  }
  if (!Number.isInteger(adultsN) || adultsN < 1 || adultsN > 20 || !Number.isInteger(childrenN) || childrenN < 0 || childrenN > 10) {
    return NextResponse.json({ error: 'Invalid guest numbers.' }, { status: 400 });
  }
  if (!/^\S+@\S+\.\S+$/.test(String(email))) {
    return NextResponse.json({ error: 'Invalid email address.' }, { status: 400 });
  }

  try {
    const booking = await prisma.$transaction(async tx => {
      const slot = await tx.slot.findUnique({ where: { id: String(slotId) } });
      if (!slot) throw new Error('SLOT_NOT_FOUND');

      const agg = await tx.booking.aggregate({
        _sum: { adults: true, children: true },
        where: { slotId: slot.id, status: { in: ['PENDING', 'CONFIRMED'] } },
      });
      const bookedGuests = (agg._sum.adults ?? 0) + (agg._sum.children ?? 0);
      if (bookedGuests + adultsN + childrenN > slot.capacity) {
        throw new Error('SLOT_FULL');
      }

      return tx.booking.create({
        data: {
          ref: bookingRef(),
          slotId: slot.id,
          date: slot.date,
          time: slot.time,
          adults: adultsN,
          children: childrenN,
          totalAmount: SITE.experience.price * (adultsN + childrenN),
          name: String(name).trim().slice(0, 120),
          email: String(email).trim().slice(0, 120),
          phone: String(phone).trim().slice(0, 40),
          country: country ? String(country).trim().slice(0, 60) : null,
          requests: requests ? String(requests).trim().slice(0, 1000) : null,
        },
      });
    });

    return NextResponse.json({
      booking: {
        ref: booking.ref,
        date: booking.date,
        time: booking.time,
        adults: booking.adults,
        children: booking.children,
        total: booking.totalAmount,
        currency: booking.currency,
        status: booking.status,
      },
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : '';
    if (msg === 'SLOT_NOT_FOUND') {
      return NextResponse.json({ error: 'Selected time slot was not found.' }, { status: 404 });
    }
    if (msg === 'SLOT_FULL') {
      return NextResponse.json({ error: 'Sorry, this time slot does not have enough capacity remaining.' }, { status: 409 });
    }
    console.error('[POST /api/bookings]', e);
    return NextResponse.json({ error: 'Unable to save booking.' }, { status: 500 });
  }
}
