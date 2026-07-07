import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { sendEmail, sendSms } from '@/lib/notify';

// Mechanic replies to an enquiry from the dashboard.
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

  let body: { id?: string; reply?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const { id, reply } = body;
  if (!id || !reply?.trim()) {
    return NextResponse.json({ error: 'Missing enquiry id or reply text.' }, { status: 400 });
  }

  const { data: enquiry, error: fetchError } = await supabaseAdmin
    .from('enquiries')
    .select('id, name, email, phone, message')
    .eq('id', id)
    .single();

  if (fetchError || !enquiry) {
    return NextResponse.json({ error: 'Enquiry not found.' }, { status: 404 });
  }

  const { error: updateError } = await supabaseAdmin
    .from('enquiries')
    .update({ reply: reply.trim(), status: 'replied', replied_at: new Date().toISOString() })
    .eq('id', id);

  if (updateError) {
    console.error('Enquiry update error:', updateError);
    return NextResponse.json({ error: 'Failed to save reply.' }, { status: 500 });
  }

  // Notify the customer — email + SMS if they left a phone number
  await Promise.all([
    sendEmail({
      to: enquiry.email,
      subject: 'Reply to your enquiry — MobileMech',
      html: `
        <div style="font-family:sans-serif;max-width:520px;margin:0 auto;color:#0f172a">
          <div style="background:#0ea5e9;padding:24px 32px;border-radius:12px 12px 0 0">
            <h1 style="color:white;margin:0;font-size:22px">🔧 MobileMech</h1>
          </div>
          <div style="background:#f8fafc;padding:32px;border-radius:0 0 12px 12px;border:1px solid #e2e8f0;border-top:none">
            <p>Hi ${enquiry.name}, thanks for getting in touch. Here's our reply:</p>
            <div style="background:white;border-left:4px solid #0ea5e9;border-radius:8px;padding:16px;margin:16px 0">
              <p style="margin:0;white-space:pre-wrap">${reply.trim()}</p>
            </div>
            <p style="color:#64748b;font-size:14px">Your original message:</p>
            <div style="background:#f1f5f9;border-radius:8px;padding:12px 16px;margin-bottom:20px">
              <p style="margin:0;color:#64748b;font-size:14px;white-space:pre-wrap">${enquiry.message}</p>
            </div>
            <a href="${process.env.NEXT_PUBLIC_APP_URL}/#booking" style="display:inline-block;background:#0ea5e9;color:white;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:700">
              Book a Mechanic →
            </a>
            <p style="margin-top:24px;color:#94a3b8;font-size:13px">Questions? Just reply to this email or call (000) 000-0000.</p>
          </div>
        </div>
      `,
    }),
    enquiry.phone
      ? sendSms(
          enquiry.phone,
          `MobileMech reply: ${reply.trim().slice(0, 140)} — full reply sent to your email.`
        )
      : Promise.resolve(false),
  ]);

  return NextResponse.json({ success: true });
}
