import nodemailer from 'nodemailer';

interface ConfirmationEmailPayload {
  ref: string;
  name: string;
  date: string;
  time: string;
  adults: number;
  children: number;
  total: number;
  currency: string;
}

export async function sendConfirmationEmail(to: string, booking: ConfirmationEmailPayload): Promise<void> {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.EMAIL_FROM || 'Solari Sea Safari <bookings@solariseasafari.ae>';

  if (!host || !user || !pass) {
    console.info('[Solari Email] SMTP not configured — confirmation logged:', {
      to,
      ref: booking.ref,
      date: booking.date,
      time: booking.time,
      total: `${booking.currency} ${booking.total}`,
    });
    return;
  }

  const transporter = nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT || 587) === 465,
    auth: { user, pass },
  });

  await transporter.sendMail({
    from,
    to,
    subject: `Solari Sea Safari — Booking Confirmed (${booking.ref})`,
    text: [
      `Dear ${booking.name},`,
      '',
      `Your Solari Sea Safari Full Day Experience is confirmed.`,
      `Reference: ${booking.ref}`,
      `Date: ${booking.date}`,
      `Check-in: ${booking.time} GST`,
      `Guests: ${booking.adults} adult(s), ${booking.children} child(ren)`,
      `Total Paid: ${booking.currency} ${booking.total}`,
      '',
      'Meeting Point: Beside the Sheraton beachfront at JBR, Dubai.',
    ].join('\n'),
  });
}
