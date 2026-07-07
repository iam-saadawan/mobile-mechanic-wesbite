import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { sendEmail } from '@/lib/notify';

// Mechanic completes a job: records the amount charged and payment status,
// marks everything completed, and emails the customer an invoice.
// Auth: requires a valid Supabase session token (only the mechanic has one).
export async function POST(req: NextRequest) {
  const token = req.headers.get('authorization')?.replace('Bearer ', '');
  if (!token) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(token);
  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  let body: { bookingId?: string; amount?: number; paymentStatus?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const { bookingId, amount, paymentStatus } = body;
  const parsedAmount = Number(amount);

  if (!bookingId || !Number.isFinite(parsedAmount) || parsedAmount <= 0) {
    return NextResponse.json({ error: 'A valid amount is required.' }, { status: 400 });
  }
  if (paymentStatus !== 'paid' && paymentStatus !== 'later') {
    return NextResponse.json({ error: 'Payment status must be "paid" or "later".' }, { status: 400 });
  }

  const { data: booking, error: fetchError } = await supabaseAdmin
    .from('bookings')
    .select('id, name, email, vehicle, service, address, preferred_date, preferred_time')
    .eq('id', bookingId)
    .single();

  if (fetchError || !booking) {
    return NextResponse.json({ error: 'Booking not found.' }, { status: 404 });
  }

  const isPaid = paymentStatus === 'paid';

  const { error: updateError } = await supabaseAdmin
    .from('bookings')
    .update({
      status: 'completed',
      amount_charged: parsedAmount,
      payment_status: isPaid ? 'paid' : 'unpaid',
      paid_at: isPaid ? new Date().toISOString() : null,
    })
    .eq('id', bookingId);

  if (updateError) {
    console.error('Complete-job update error:', updateError);
    return NextResponse.json({ error: 'Failed to complete the job.' }, { status: 500 });
  }

  await supabaseAdmin
    .from('live_jobs')
    .update({ mechanic_status: 'completed', updated_at: new Date().toISOString() })
    .eq('booking_id', bookingId);

  // --- Invoice email (never block completion on it) ---
  const invoiceNo = `INV-${booking.id.slice(0, 8).toUpperCase()}`;
  const amountFmt = parsedAmount.toLocaleString('en-AU', { style: 'currency', currency: 'AUD' });

  await sendEmail({
    to: booking.email,
    subject: `${isPaid ? 'Receipt' : 'Invoice'} ${invoiceNo} — MobileMech`,
    html: `
      <div style="font-family:sans-serif;max-width:520px;margin:0 auto;color:#0f172a">
        <div style="background:#0ea5e9;padding:24px 32px;border-radius:12px 12px 0 0">
          <h1 style="color:white;margin:0;font-size:22px">🔧 MobileMech</h1>
        </div>
        <div style="background:#f8fafc;padding:32px;border-radius:0 0 12px 12px;border:1px solid #e2e8f0;border-top:none">
          <table style="width:100%;margin-bottom:8px"><tr>
            <td><h2 style="margin:0">${isPaid ? 'Receipt' : 'Invoice'}</h2></td>
            <td style="text-align:right;color:#64748b;font-size:14px">${invoiceNo}<br/>${new Date().toLocaleDateString('en-AU')}</td>
          </tr></table>
          <p>Hi ${booking.name}, thanks for choosing MobileMech. Your job is complete — here's your ${isPaid ? 'receipt' : 'invoice'}:</p>
          <table style="width:100%;border-collapse:collapse;margin:20px 0;background:white;border:1px solid #e2e8f0;border-radius:8px">
            <tr style="border-bottom:1px solid #e2e8f0">
              <td style="padding:12px 16px;color:#64748b">Service</td>
              <td style="padding:12px 16px;font-weight:600;text-align:right">${booking.service}</td>
            </tr>
            <tr style="border-bottom:1px solid #e2e8f0">
              <td style="padding:12px 16px;color:#64748b">Vehicle</td>
              <td style="padding:12px 16px;font-weight:600;text-align:right">${booking.vehicle}</td>
            </tr>
            <tr style="border-bottom:1px solid #e2e8f0">
              <td style="padding:12px 16px;color:#64748b">Date</td>
              <td style="padding:12px 16px;font-weight:600;text-align:right">${booking.preferred_date} at ${booking.preferred_time}</td>
            </tr>
            <tr style="border-bottom:1px solid #e2e8f0">
              <td style="padding:12px 16px;color:#64748b">Location</td>
              <td style="padding:12px 16px;font-weight:600;text-align:right">${booking.address}</td>
            </tr>
            <tr>
              <td style="padding:14px 16px;font-weight:700;font-size:16px">Total</td>
              <td style="padding:14px 16px;font-weight:800;font-size:18px;text-align:right;color:#0284c7">${amountFmt}</td>
            </tr>
          </table>
          <div style="text-align:center;padding:12px;border-radius:8px;font-weight:700;letter-spacing:0.04em;${
            isPaid
              ? 'background:#ecfdf5;color:#059669;border:1px solid #a7f3d0'
              : 'background:#fffbeb;color:#d97706;border:1px solid #fde68a'
          }">
            ${isPaid ? '✓ PAID — THANK YOU' : `AMOUNT DUE: ${amountFmt}`}
          </div>
          ${isPaid ? '' : `<p style="color:#64748b;font-size:14px;margin-top:16px">Payment was arranged directly with your mechanic. Questions? Call (000) 000-0000.</p>`}
          <p style="margin-top:24px;color:#94a3b8;font-size:13px">Thanks for supporting a local Perth business. We'd love to see you again!</p>
        </div>
      </div>
    `,
  });

  return NextResponse.json({ success: true });
}
