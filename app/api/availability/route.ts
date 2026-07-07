import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { unavailableSlots } from '@/lib/slots';

// Public endpoint: which time slots are unavailable on a given date.
// Returns only time strings — no customer data.
export async function GET(req: NextRequest) {
  const date = req.nextUrl.searchParams.get('date');

  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: 'Invalid date.' }, { status: 400 });
  }

  const { data, error } = await supabaseAdmin
    .from('bookings')
    .select('preferred_time')
    .eq('preferred_date', date)
    .neq('status', 'completed');

  if (error) {
    console.error('Availability query error:', error);
    return NextResponse.json({ error: 'Could not load availability.' }, { status: 500 });
  }

  return NextResponse.json({
    unavailable: unavailableSlots(data.map((b) => b.preferred_time)),
  });
}
