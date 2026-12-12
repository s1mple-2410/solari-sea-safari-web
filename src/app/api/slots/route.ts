import { NextResponse } from 'next/server';
import { ensureSlotsSeeded, prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await ensureSlotsSeeded();
    const todayStr = new Date().toISOString().slice(0, 10);

    const slots = await prisma.slot.findMany({
      where: { date: { gte: todayStr } },
      orderBy: [{ date: 'asc' }, { time: 'asc' }],
      include: {
        bookings: {
          where: { status: { in: ['PENDING', 'CONFIRMED'] } },
          select: { adults: true, children: true },
        },
      },
    });

    const formatted = slots.map(slot => {
      const bookedGuests = slot.bookings.reduce((sum, b) => sum + b.adults + b.children, 0);
      return {
        id: slot.id,
        date: slot.date,
        time: slot.time,
        capacity: slot.capacity,
        remaining: Math.max(0, slot.capacity - bookedGuests),
      };
    });

    return NextResponse.json({ slots: formatted });
  } catch (err) {
    console.error('[GET /api/slots]', err);
    return NextResponse.json({ error: 'Unable to load available time slots.' }, { status: 500 });
  }
}
