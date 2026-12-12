import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

function isAuthorized(req: NextRequest): boolean {
  const token = process.env.ADMIN_TOKEN;
  if (!token || token === 'change-me') return false;
  const auth = req.headers.get('authorization') || '';
  return auth === `Bearer ${token}`;
}

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  const bookings = await prisma.booking.findMany({
    orderBy: { createdAt: 'desc' },
    take: 100,
  });

  return NextResponse.json({ bookings });
}

export async function PATCH(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const ref = body?.ref ? String(body.ref) : '';
  const status = body?.status ? String(body.status).toUpperCase() : '';

  if (!ref || !['PENDING', 'CONFIRMED', 'CANCELLED', 'REFUNDED'].includes(status)) {
    return NextResponse.json({ error: 'Valid ref and status are required.' }, { status: 400 });
  }

  const updated = await prisma.booking.update({
    where: { ref },
    data: { status },
  });

  return NextResponse.json({ booking: updated });
}
