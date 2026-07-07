import { Resend } from 'resend';

// Server-only notification helpers.
// Email failures are logged but never thrown — a booking/enquiry must succeed
// even if the email provider is down or sandboxed.

const resend = new Resend(process.env.RESEND_API_KEY);

// Resend sandbox (onboarding@resend.dev) only delivers to the account owner's
// email. Once a domain is verified in Resend, set RESEND_FROM in .env.local,
// e.g. "MobileMech <bookings@yourdomain.com.au>" — no code change needed.
const FROM = process.env.RESEND_FROM || 'MobileMech <onboarding@resend.dev>';

export async function sendEmail(opts: { to: string; subject: string; html: string }) {
  try {
    const { error } = await resend.emails.send({ from: FROM, ...opts });
    if (error) console.error(`Email to ${opts.to} failed:`, error);
    return !error;
  } catch (err) {
    console.error(`Email to ${opts.to} threw:`, err);
    return false;
  }
}

// SMS via Twilio's REST API (no SDK needed). Silently skipped until
// TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN and TWILIO_FROM_NUMBER are set.
export async function sendSms(to: string, body: string) {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_FROM_NUMBER;

  if (!sid || !token || !from) {
    console.log('SMS skipped (Twilio not configured):', body.slice(0, 60));
    return false;
  }

  try {
    const res = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`,
      {
        method: 'POST',
        headers: {
          Authorization: 'Basic ' + Buffer.from(`${sid}:${token}`).toString('base64'),
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({ To: to, From: from, Body: body }),
      }
    );
    if (!res.ok) console.error('SMS failed:', await res.text());
    return res.ok;
  } catch (err) {
    console.error('SMS threw:', err);
    return false;
  }
}
