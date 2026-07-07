import { NextRequest, NextResponse } from 'next/server';
import arcjet, { tokenBucket, shield } from '@arcjet/next';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { sendEmail, sendSms } from '@/lib/notify';

const aj = arcjet({
  key: process.env.ARCJET_KEY!,
  characteristics: ['ip.src'],
  rules: [
    // Max 5 enquiries per IP per hour
    tokenBucket({ mode: 'LIVE', refillRate: 5, interval: '1h', capacity: 5 }),
    shield({ mode: 'LIVE' }),
  ],
});

export async function POST(req: NextRequest) {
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

  const { name, email, phone, message } = body;
  if (!name || !email || !message) {
    return NextResponse.json({ error: 'Missing required fields.' }, { status: 400 });
  }
  if (message.length > 2000) {
    return NextResponse.json({ error: 'Message too long.' }, { status: 400 });
  }

  const { data: enquiry, error: dbError } = await supabaseAdmin
    .from('enquiries')
    .insert({ name, email, phone: phone || null, message, status: 'new' })
    .select('id')
    .single();

  if (dbError || !enquiry) {
    console.error('Enquiry insert error:', dbError);
    return NextResponse.json({ error: 'Failed to send enquiry. Please try again.' }, { status: 500 });
  }

  // Notify mechanic — email + SMS (never block the enquiry on these)
  await Promise.all([
    sendEmail({
      to: process.env.MECHANIC_EMAIL!,
      subject: `💬 New Enquiry — ${name}`,
      html: `
        <div style="font-family:sans-serif;max-width:520px;margin:0 auto;color:#0f172a">
          <div style="background:#0f172a;padding:24px 32px;border-radius:12px 12px 0 0">
            <h1 style="color:#0ea5e9;margin:0;font-size:20px">New Customer Enquiry</h1>
          </div>
          <div style="background:#f8fafc;padding:32px;border-radius:0 0 12px 12px;border:1px solid #e2e8f0;border-top:none">
            <table style="width:100%;border-collapse:collapse">
              <tr><td style="padding:8px 0;color:#64748b;width:30%">From</td><td style="font-weight:600">${name}</td></tr>
              <tr><td style="padding:8px 0;color:#64748b">Email</td><td style="font-weight:600">${email}</td></tr>
              ${phone ? `<tr><td style="padding:8px 0;color:#64748b">Phone</td><td style="font-weight:600">${phone}</td></tr>` : ''}
            </table>
            <div style="background:white;border:1px solid #e2e8f0;border-radius:8px;padding:16px;margin:16px 0">
              <p style="margin:0;white-space:pre-wrap">${message}</p>
            </div>
            <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard" style="display:inline-block;background:#0ea5e9;color:white;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:700">
              Reply from Dashboard →
            </a>
          </div>
        </div>
      `,
    }),
    process.env.MECHANIC_PHONE
      ? sendSms(
          process.env.MECHANIC_PHONE,
          `New MobileMech enquiry from ${name}: "${message.slice(0, 100)}" — reply from the dashboard.`
        )
      : Promise.resolve(false),
  ]);

  return NextResponse.json({ success: true });
}
