import { NextRequest, NextResponse } from 'next/server';
import arcjet, { tokenBucket, shield } from '@arcjet/next';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { sendEmail, sendSms } from '@/lib/notify';
import { TIME_SLOTS, blockedSlotsFor } from '@/lib/slots';

const aj = arcjet({
  key: process.env.ARCJET_KEY!,
  characteristics: ['ip.src'],
  rules: [
    // Max 3 booking attempts per IP per hour
    tokenBucket({ mode: 'LIVE', refillRate: 3, interval: '1h', capacity: 3 }),
    // Block common attack patterns
    shield({ mode: 'LIVE' }),
  ],
});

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

  const { name, phone, email, address, vehicle, service, serviceOther, date, time, notes } = body;

  if (!name || !phone || !email || !address || !vehicle || !service || !date || !time) {
    return NextResponse.json({ error: 'Missing required fields.' }, { status: 400 });
  }
  if (!/^\+?[\d\s()-]{8,16}$/.test(phone)) {
    return NextResponse.json({ error: 'Enter a valid phone number.' }, { status: 400 });
  }
  if (service === 'Other' && (!serviceOther || serviceOther.trim().length < 5)) {
    return NextResponse.json({ error: 'Please describe the service you need.' }, { status: 400 });
  }
  if (!TIME_SLOTS.includes(time as (typeof TIME_SLOTS)[number])) {
    return NextResponse.json({ error: 'Invalid time slot.' }, { status: 400 });
  }

  // "Other" bookings store the customer's description inline
  const serviceLabel =
    service === 'Other' ? `Other — ${serviceOther.trim().slice(0, 200)}` : service;

  // --- Conflict check: the requested slot must not clash with an existing job.
  // A job blocks its own slot plus one slot either side (work + travel buffer),
  // so we reject if any active booking sits within one slot of the request.
  const { data: clashes, error: clashError } = await supabaseAdmin
    .from('bookings')
    .select('id')
    .eq('preferred_date', date)
    .neq('status', 'completed')
    .in('preferred_time', blockedSlotsFor(time));

  if (clashError) {
    console.error('Conflict check error:', clashError);
    return NextResponse.json({ error: 'Could not verify availability. Please try again.' }, { status: 500 });
  }
  if (clashes && clashes.length > 0) {
    return NextResponse.json(
      { error: 'That time slot is no longer available — the mechanic has a nearby job. Please pick another time.' },
      { status: 409 }
    );
  }

  // --- Save booking ---
  const { data: booking, error: dbError } = await supabaseAdmin
    .from('bookings')
    .insert({
      name, phone, email, address, vehicle,
      service: serviceLabel,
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

  // --- Notifications (never block the booking on these) ---
  await Promise.all([
    sendEmail({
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
              <tr><td style="padding:8px 0;color:#64748b;width:40%">Service</td><td style="font-weight:600">${serviceLabel}</td></tr>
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
    }),
    sendEmail({
      to: process.env.MECHANIC_EMAIL!,
      subject: `🔔 New Booking — ${serviceLabel} (${name})`,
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
              <tr><td style="padding:8px 0;color:#64748b">Service</td><td style="font-weight:600">${serviceLabel}</td></tr>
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
    }),
    process.env.MECHANIC_PHONE
      ? sendSms(
          process.env.MECHANIC_PHONE,
          `New MobileMech booking: ${serviceLabel} for ${name}, ${date} ${time} at ${address}. Ph ${phone}`
        )
      : Promise.resolve(false),
  ]);

  return NextResponse.json({ success: true, bookingId: booking.id });
}
