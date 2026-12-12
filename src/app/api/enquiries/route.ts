import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const { type, name, email, phone, bookingRef, message } = body as Record<string, unknown>;
  const enquiryType = String(type || 'GENERAL').toUpperCase();

  if (!name || !email || !message) {
    return NextResponse.json({ error: 'Name, email, and message are required.' }, { status: 400 });
  }
  if (!/^\S+@\S+\.\S+$/.test(String(email))) {
    return NextResponse.json({ error: 'Invalid email address.' }, { status: 400 });
  }
  if (!['GENERAL', 'BOOKING', 'COMPLAINT'].includes(enquiryType)) {
    return NextResponse.json({ error: 'Invalid enquiry type.' }, { status: 400 });
  }

  const enquiry = await prisma.enquiry.create({
    data: {
      type: enquiryType,
      name: String(name).slice(0, 120),
      email: String(email).slice(0, 120),
      phone: phone ? String(phone).slice(0, 40) : null,
      bookingRef: bookingRef ? String(bookingRef).slice(0, 40) : null,
      message: String(message).slice(0, 2000),
    },
  });

  return NextResponse.json({ enquiry: { id: enquiry.id, status: enquiry.status } });
}
