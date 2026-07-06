import { NextRequest, NextResponse } from 'next/server';
import arcjet, { tokenBucket, shield } from '@arcjet/next';
import { Resend } from 'resend';
import { supabaseAdmin } from '@/lib/supabase-admin';

const aj = arcjet({
  key: process.env.ARCJET_KEY!,
  characteristics: ['ip.src'],
  rules: [
    // Max 3 booking attempts per IP per hour
    tokenBucket({
      mode: 'LIVE',
      refillRate: 3,
      interval: '1h',
      capacity: 3,
    }),
    // Block common attack patterns
    shield({ mode: 'LIVE' }),
  ],
});

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: NextRequest) {
  // --- Security: rate limit + shield ---
  const decision = await aj.protect(req, { requested: 1 });
  if (decision.isDenied()) {
    return NextResponse.json(
      { error: 'Too many requests. Please wait before submitting again.' },
      { status: 429 }
    );
  }

  let body: Record<string, string>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const { name, phone, email, address, vehicle, service, date, time, notes } = body;

  // Basic server-side validation
  if (!name || !phone || !email || !address || !vehicle || !service || !date || !time) {
    return NextResponse.json({ error: 'Missing required fields.' }, { status: 400 });
  }

  // --- Save booking to Supabase ---
  const { data: booking, error: dbError } = await supabaseAdmin
    .from('bookings')
    .insert({
      name,
      phone,
      email,
      address,
      vehicle,
      service,
      preferred_date: date,
      preferred_time: time,
      notes: notes || null,
      status: 'pending',
    })
    .select('id')
    .single();

  if (dbError || !booking) {
    console.error('Supabase insert error:', dbError);
    return NextResponse.json({ error: 'Failed to save booking. Please try again.' }, { status: 500 });
  }

  const trackingUrl = `${process.env.NEXT_PUBLIC_APP_URL}/track/${booking.id}`;

  // --- Email to customer ---
  await resend.emails.send({
    from: 'MobileMech <onboarding@resend.dev>',
    to: email,
    subject: 'Booking Confirmed — MobileMech',
    html: `
      <div style="font-family:sans-serif;max-width:520px;margin:0 auto;color:#0f172a">
        <div style="background:#0ea5e9;padding:24px 32px;border-radius:12px 12px 0 0">
          <h1 style="color:white;margin:0;font-size:22px">🔧 MobileMech</h1>
        </div>
        <div style="background:#f8fafc;padding:32px;border-radius:0 0 12px 12px;border:1px solid #e2e8f0;border-top:none">
          <h2 style="margin-top:0">Booking Confirmed!</h2>
          <p>Hi ${name}, we've received your request and we'll call you within <strong>15 minutes</strong> to confirm.</p>
          <table style="width:100%;border-collapse:collapse;margin:20px 0">
            <tr><td style="padding:8px 0;color:#64748b;width:40%">Service</td><td style="font-weight:600">${service}</td></tr>
            <tr><td style="padding:8px 0;color:#64748b">Vehicle</td><td style="font-weight:600">${vehicle}</td></tr>
            <tr><td style="padding:8px 0;color:#64748b">Date & Time</td><td style="font-weight:600">${date} at ${time}</td></tr>
            <tr><td style="padding:8px 0;color:#64748b">Location</td><td style="font-weight:600">${address}</td></tr>
          </table>
          <a href="${trackingUrl}" style="display:inline-block;background:#0ea5e9;color:white;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:700;margin-top:8px">
            Track Your Mechanic →
          </a>
          <p style="margin-top:24px;color:#94a3b8;font-size:13px">No payment needed until the job is done. Questions? Call us: (000) 000-0000</p>
        </div>
      </div>
    `,
  });

  // --- Notification to mechanic ---
  await resend.emails.send({
    from: 'MobileMech Bookings <onboarding@resend.dev>',
    to: process.env.MECHANIC_EMAIL!,
    subject: `🔔 New Booking — ${service} (${name})`,
    html: `
      <div style="font-family:sans-serif;max-width:520px;margin:0 auto;color:#0f172a">
        <div style="background:#0f172a;padding:24px 32px;border-radius:12px 12px 0 0">
          <h1 style="color:#0ea5e9;margin:0;font-size:20px">New Booking Received</h1>
        </div>
        <div style="background:#f8fafc;padding:32px;border-radius:0 0 12px 12px;border:1px solid #e2e8f0;border-top:none">
          <table style="width:100%;border-collapse:collapse">
            <tr><td style="padding:8px 0;color:#64748b;width:40%">Customer</td><td style="font-weight:600">${name}</td></tr>
            <tr><td style="padding:8px 0;color:#64748b">Phone</td><td style="font-weight:600">${phone}</td></tr>
            <tr><td style="padding:8px 0;color:#64748b">Email</td><td style="font-weight:600">${email}</td></tr>
            <tr><td style="padding:8px 0;color:#64748b">Vehicle</td><td style="font-weight:600">${vehicle}</td></tr>
            <tr><td style="padding:8px 0;color:#64748b">Service</td><td style="font-weight:600">${service}</td></tr>
            <tr><td style="padding:8px 0;color:#64748b">Date & Time</td><td style="font-weight:600">${date} at ${time}</td></tr>
            <tr><td style="padding:8px 0;color:#64748b">Location</td><td style="font-weight:600">${address}</td></tr>
            ${notes ? `<tr><td style="padding:8px 0;color:#64748b">Notes</td><td>${notes}</td></tr>` : ''}
          </table>
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard" style="display:inline-block;background:#0f172a;color:white;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:700;margin-top:16px">
            Open Dashboard →
          </a>
        </div>
      </div>
    `,
  });

  return NextResponse.json({ success: true, bookingId: booking.id });
}
