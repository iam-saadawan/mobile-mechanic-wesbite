'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import {
  Wrench, LogOut, Clock, CheckCircle2, AlertCircle,
  ChevronDown, MapPin, Phone, Car, Calendar, Loader2,
  MessageSquare, Mail, Send, DollarSign,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

type Booking = {
  id: string;
  created_at: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  vehicle: string;
  service: string;
  preferred_date: string;
  preferred_time: string;
  notes?: string;
  status: string;
  amount_charged?: number | null;
  payment_status?: 'paid' | 'unpaid' | null;
  paid_at?: string | null;
  live_jobs?: { id: string; mechanic_status: string; eta_minutes: number }[];
};

const statusColour: Record<string, string> = {
  pending:     'bg-amber-50 text-amber-600 border-amber-200',
  confirmed:   'bg-sky-50 text-sky-600 border-sky-200',
  en_route:    'bg-violet-50 text-violet-600 border-violet-200',
  arrived:     'bg-emerald-50 text-emerald-600 border-emerald-200',
  completed:   'bg-slate-50 text-slate-500 border-slate-200',
};

const statusLabel: Record<string, string> = {
  pending: 'Pending', confirmed: 'Confirmed', en_route: 'En Route',
  arrived: 'Arrived', completed: 'Completed',
};

type Enquiry = {
  id: string;
  created_at: string;
  name: string;
  email: string;
  phone?: string;
  message: string;
  reply?: string;
  status: 'new' | 'replied';
  replied_at?: string;
};

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState<{ email?: string } | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [updating, setUpdating] = useState<string | null>(null);
  const [etaInputs, setEtaInputs] = useState<Record<string, string>>({});
  const [tab, setTab] = useState<'active' | 'completed' | 'enquiries'>('active');
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [replyInputs, setReplyInputs] = useState<Record<string, string>>({});
  const [replying, setReplying] = useState<string | null>(null);
  const [replyError, setReplyError] = useState<Record<string, string>>({});
  const [completingId, setCompletingId] = useState<string | null>(null);
  const [completeAmount, setCompleteAmount] = useState('');
  const [completePaid, setCompletePaid] = useState<'paid' | 'later'>('paid');
  const [completeError, setCompleteError] = useState('');

  const fetchBookings = useCallback(async () => {
    const { data } = await supabase
      .from('bookings')
      .select('*, live_jobs(id, mechanic_status, eta_minutes)')
      .order('created_at', { ascending: false });
    if (data) setBookings(data);
  }, []);

  const fetchEnquiries = useCallback(async () => {
    const { data } = await supabase
      .from('enquiries')
      .select('*')
      .order('created_at', { ascending: false });
    if (data) setEnquiries(data);
  }, []);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) { router.push('/dashboard/login'); return; }
      setUser(user);
      Promise.all([fetchBookings(), fetchEnquiries()]).finally(() => setLoading(false));
    });

    // Real-time: refresh when bookings or enquiries change
    const channel = supabase
      .channel('dashboard')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, fetchBookings)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'live_jobs' }, fetchBookings)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'enquiries' }, fetchEnquiries)
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [router, fetchBookings, fetchEnquiries]);

  async function sendReply(enquiry: Enquiry) {
    const reply = replyInputs[enquiry.id]?.trim();
    if (!reply) return;
    setReplying(enquiry.id);
    setReplyError((prev) => ({ ...prev, [enquiry.id]: '' }));
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch('/api/enquiries/reply', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session?.access_token}`,
        },
        body: JSON.stringify({ id: enquiry.id, reply }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to send reply.');
      setReplyInputs((prev) => ({ ...prev, [enquiry.id]: '' }));
      await fetchEnquiries();
    } catch (err: unknown) {
      setReplyError((prev) => ({
        ...prev,
        [enquiry.id]: err instanceof Error ? err.message : 'Failed to send reply.',
      }));
    } finally {
      setReplying(null);
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push('/dashboard/login');
  }

  async function startJob(booking: Booking) {
    setUpdating(booking.id);
    const liveJob = booking.live_jobs?.[0];
    if (liveJob) {
      await supabase.from('live_jobs')
        .update({ mechanic_status: 'en_route', eta_minutes: 30, updated_at: new Date().toISOString() })
        .eq('id', liveJob.id);
    } else {
      await supabase.from('live_jobs')
        .insert({ booking_id: booking.id, mechanic_status: 'en_route', eta_minutes: 30 });
    }
    await supabase.from('bookings').update({ status: 'confirmed' }).eq('id', booking.id);
    await fetchBookings();
    setUpdating(null);
  }

  async function markArrived(booking: Booking) {
    setUpdating(booking.id);
    const liveJob = booking.live_jobs?.[0];
    if (liveJob) {
      await supabase.from('live_jobs')
        .update({ mechanic_status: 'arrived', updated_at: new Date().toISOString() })
        .eq('id', liveJob.id);
    }
    await supabase.from('bookings').update({ status: 'confirmed' }).eq('id', booking.id);
    await fetchBookings();
    setUpdating(null);
  }

  async function completeJob(booking: Booking) {
    const amount = parseFloat(completeAmount);
    if (isNaN(amount) || amount <= 0) {
      setCompleteError('Enter the amount charged.');
      return;
    }
    setUpdating(booking.id);
    setCompleteError('');
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch('/api/complete-job', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session?.access_token}`,
        },
        body: JSON.stringify({ bookingId: booking.id, amount, paymentStatus: completePaid }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to complete job.');
      setCompletingId(null);
      setCompleteAmount('');
      setCompletePaid('paid');
      await fetchBookings();
    } catch (err: unknown) {
      setCompleteError(err instanceof Error ? err.message : 'Failed to complete job.');
    } finally {
      setUpdating(null);
    }
  }

  async function markAsPaid(booking: Booking) {
    setUpdating(booking.id);
    await supabase.from('bookings')
      .update({ payment_status: 'paid', paid_at: new Date().toISOString() })
      .eq('id', booking.id);
    await fetchBookings();
    setUpdating(null);
  }

  async function updateEta(booking: Booking) {
    const eta = parseInt(etaInputs[booking.id] || '');
    if (isNaN(eta) || eta < 1) return;
    setUpdating(booking.id);
    const liveJob = booking.live_jobs?.[0];
    if (liveJob) {
      await supabase.from('live_jobs')
        .update({ eta_minutes: eta, updated_at: new Date().toISOString() })
        .eq('id', liveJob.id);
    }
    await fetchBookings();
    setUpdating(null);
  }

  const activeBookings = bookings.filter((b) => b.status !== 'completed');
  const completedBookings = bookings.filter((b) => b.status === 'completed');
  const displayed = tab === 'active' ? activeBookings : completedBookings;

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-sky-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-100 sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-sky-500 flex items-center justify-center">
              <Wrench className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-bold text-slate-800">Mobile<span className="text-sky-500">Mech</span></span>
            <span className="text-slate-300 mx-1">|</span>
            <span className="text-sm text-slate-500 font-medium">Dashboard</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs text-slate-400 hidden sm:block">{user?.email}</span>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 font-medium"
            >
              <LogOut className="w-4 h-4" /> Sign out
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          {[
            { label: 'Total Bookings', value: bookings.length, icon: Calendar, colour: 'text-sky-500' },
            { label: 'Active Jobs', value: activeBookings.length, icon: AlertCircle, colour: 'text-amber-500' },
            { label: 'En Route', value: bookings.filter((b) => b.live_jobs?.[0]?.mechanic_status === 'en_route').length, icon: Clock, colour: 'text-violet-500' },
            { label: 'Completed', value: completedBookings.length, icon: CheckCircle2, colour: 'text-emerald-500' },
            { label: 'New Enquiries', value: enquiries.filter((e) => e.status === 'new').length, icon: MessageSquare, colour: 'text-rose-500' },
          ].map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.label} className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-3">
                <div className={`w-9 h-9 rounded-lg bg-slate-50 flex items-center justify-center shrink-0`}>
                  <Icon className={`w-5 h-5 ${s.colour}`} />
                </div>
                <div>
                  <div className="text-xl font-extrabold text-slate-800">{s.value}</div>
                  <div className="text-xs text-slate-400 font-medium">{s.label}</div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-5">
          {(['active', 'completed', 'enquiries'] as const).map((t) => {
            const label =
              t === 'active' ? `Active (${activeBookings.length})`
              : t === 'completed' ? `Completed (${completedBookings.length})`
              : `Enquiries (${enquiries.filter((e) => e.status === 'new').length} new)`;
            return (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                  tab === t ? 'bg-sky-500 text-white' : 'bg-white border border-slate-200 text-slate-500 hover:text-slate-700'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Enquiries list */}
        {tab === 'enquiries' ? (
          enquiries.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
              <MessageSquare className="w-12 h-12 text-slate-200 mx-auto mb-3" />
              <p className="text-slate-400 font-medium">No enquiries yet.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {enquiries.map((e) => (
                <motion.div
                  key={e.id}
                  layout
                  className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5"
                >
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-rose-500 flex items-center justify-center text-white font-bold text-sm shrink-0">
                        {e.name[0].toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-slate-800">{e.name}</span>
                          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${
                            e.status === 'new'
                              ? 'bg-rose-50 text-rose-600 border-rose-200'
                              : 'bg-emerald-50 text-emerald-600 border-emerald-200'
                          }`}>
                            {e.status === 'new' ? 'Needs Reply' : 'Replied'}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-slate-400 mt-0.5 flex-wrap">
                          <a href={`mailto:${e.email}`} className="flex items-center gap-1 hover:text-sky-500">
                            <Mail className="w-3 h-3" /> {e.email}
                          </a>
                          {e.phone && (
                            <a href={`tel:${e.phone}`} className="flex items-center gap-1 hover:text-sky-500">
                              <Phone className="w-3 h-3" /> {e.phone}
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                    <span className="text-xs text-slate-400 shrink-0">
                      {new Date(e.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl mb-3">
                    <p className="text-sm text-slate-700 whitespace-pre-wrap">{e.message}</p>
                  </div>

                  {e.status === 'replied' && e.reply ? (
                    <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100">
                      <p className="text-xs text-emerald-600 font-semibold mb-1">Your reply — sent to customer</p>
                      <p className="text-sm text-slate-700 whitespace-pre-wrap">{e.reply}</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <textarea
                        rows={3}
                        placeholder="Type your reply — the customer gets it by email (and SMS if they left a number)..."
                        value={replyInputs[e.id] || ''}
                        onChange={(ev) => setReplyInputs((prev) => ({ ...prev, [e.id]: ev.target.value }))}
                        className="form-field resize-none"
                      />
                      {replyError[e.id] && (
                        <p className="text-xs text-red-500">{replyError[e.id]}</p>
                      )}
                      <button
                        onClick={() => sendReply(e)}
                        disabled={replying === e.id || !replyInputs[e.id]?.trim()}
                        className="btn-primary py-2.5 px-5 text-sm disabled:opacity-50"
                      >
                        {replying === e.id
                          ? <><Loader2 className="w-4 h-4 animate-spin" /> Sending...</>
                          : <><Send className="w-4 h-4" /> Send Reply</>}
                      </button>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          )
        ) : displayed.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <CheckCircle2 className="w-12 h-12 text-slate-200 mx-auto mb-3" />
            <p className="text-slate-400 font-medium">
              {tab === 'active' ? 'No active bookings right now.' : 'No completed jobs yet.'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {displayed.map((b) => {
              const liveJob = b.live_jobs?.[0];
              const mechStatus = liveJob?.mechanic_status || 'pending';
              const isExpanded = expanded === b.id;
              const isUpdating = updating === b.id;

              return (
                <motion.div
                  key={b.id}
                  layout
                  className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden"
                >
                  {/* Card header */}
                  <button
                    onClick={() => setExpanded(isExpanded ? null : b.id)}
                    className="w-full px-5 py-4 flex items-center gap-4 text-left hover:bg-slate-50 transition-colors"
                  >
                    <div className="w-10 h-10 rounded-xl bg-sky-500 flex items-center justify-center text-white font-bold text-sm shrink-0">
                      {b.name[0].toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-slate-800">{b.name}</span>
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${statusColour[mechStatus] || statusColour.pending}`}>
                          {statusLabel[mechStatus] || 'Pending'}
                        </span>
                        {b.status === 'completed' && b.amount_charged != null && (
                          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${
                            b.payment_status === 'paid'
                              ? 'bg-emerald-50 text-emerald-600 border-emerald-200'
                              : 'bg-amber-50 text-amber-600 border-amber-200'
                          }`}>
                            ${b.amount_charged} {b.payment_status === 'paid' ? '· Paid' : '· Due'}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-slate-400 mt-0.5 truncate">{b.service} · {b.vehicle}</p>
                    </div>
                    <div className="text-right shrink-0 hidden sm:block">
                      <p className="text-sm font-semibold text-slate-700">{b.preferred_date}</p>
                      <p className="text-xs text-slate-400">{b.preferred_time}</p>
                    </div>
                    <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                  </button>

                  {/* Expanded details */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 pb-5 border-t border-slate-100 pt-4 space-y-4">
                          {/* Info grid */}
                          <div className="grid sm:grid-cols-2 gap-3">
                            {[
                              { icon: Phone, label: 'Phone', value: b.phone, href: `tel:${b.phone}` },
                              { icon: Car, label: 'Vehicle', value: b.vehicle },
                              { icon: MapPin, label: 'Location', value: b.address },
                              { icon: Calendar, label: 'Date & Time', value: `${b.preferred_date} at ${b.preferred_time}` },
                            ].map(({ icon: Icon, label, value, href }) => (
                              <div key={label} className="flex items-start gap-3 p-3 bg-slate-50 rounded-xl">
                                <Icon className="w-4 h-4 text-sky-500 mt-0.5 shrink-0" />
                                <div>
                                  <p className="text-xs text-slate-400 font-medium">{label}</p>
                                  {href ? (
                                    <a href={href} className="text-sm font-semibold text-sky-500 hover:underline">{value}</a>
                                  ) : (
                                    <p className="text-sm font-semibold text-slate-700">{value}</p>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>

                          {b.notes && (
                            <div className="p-3 bg-amber-50 rounded-xl border border-amber-100">
                              <p className="text-xs text-amber-600 font-medium mb-1">Customer Notes</p>
                              <p className="text-sm text-slate-700">{b.notes}</p>
                            </div>
                          )}

                          {/* Tracking link */}
                          <div className="flex items-center gap-2 p-3 bg-sky-50 rounded-xl border border-sky-100">
                            <p className="text-xs text-slate-500 flex-1 truncate">
                              Customer tracking link:
                              <span className="font-mono ml-1 text-sky-600">/track/{b.id.slice(0, 8)}...</span>
                            </p>
                            <button
                              onClick={() => navigator.clipboard.writeText(`${window.location.origin}/track/${b.id}`)}
                              className="text-xs font-semibold text-sky-600 hover:text-sky-700 shrink-0"
                            >
                              Copy
                            </button>
                          </div>

                          {/* ETA updater */}
                          {liveJob && mechStatus === 'en_route' && (
                            <div className="flex items-center gap-2">
                              <input
                                type="number"
                                placeholder="ETA (min)"
                                value={etaInputs[b.id] || ''}
                                onChange={(e) => setEtaInputs((prev) => ({ ...prev, [b.id]: e.target.value }))}
                                className="form-field flex-1"
                                min="1"
                                max="120"
                              />
                              <button
                                onClick={() => updateEta(b)}
                                disabled={isUpdating}
                                className="btn-primary py-2.5 px-4 text-sm shrink-0"
                              >
                                Update ETA
                              </button>
                            </div>
                          )}

                          {/* Payment summary (completed jobs) */}
                          {b.status === 'completed' && b.amount_charged != null && (
                            <div className={`flex items-center justify-between p-3 rounded-xl border ${
                              b.payment_status === 'paid'
                                ? 'bg-emerald-50 border-emerald-100'
                                : 'bg-amber-50 border-amber-100'
                            }`}>
                              <div className="flex items-center gap-2">
                                <DollarSign className={`w-4 h-4 ${b.payment_status === 'paid' ? 'text-emerald-500' : 'text-amber-500'}`} />
                                <span className="text-sm font-semibold text-slate-700">
                                  ${b.amount_charged} — {b.payment_status === 'paid' ? 'Paid' : 'Awaiting payment'}
                                </span>
                              </div>
                              {b.payment_status !== 'paid' && (
                                <button
                                  onClick={() => markAsPaid(b)}
                                  disabled={isUpdating}
                                  className="text-xs font-bold text-emerald-600 hover:text-emerald-700 bg-white border border-emerald-200 rounded-lg px-3 py-1.5"
                                >
                                  {isUpdating ? 'Saving...' : 'Mark as Paid'}
                                </button>
                              )}
                            </div>
                          )}

                          {/* Completion form */}
                          {completingId === b.id && b.status !== 'completed' ? (
                            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                              <p className="text-sm font-bold text-slate-700">Complete job & send invoice</p>
                              <div className="flex items-center gap-2">
                                <span className="text-slate-400 font-bold">$</span>
                                <input
                                  type="number"
                                  min="1"
                                  step="0.01"
                                  placeholder="Amount charged (AUD)"
                                  value={completeAmount}
                                  onChange={(e) => setCompleteAmount(e.target.value)}
                                  className="form-field flex-1"
                                />
                              </div>
                              <div className="flex gap-2">
                                {([['paid', '✓ Paid now'], ['later', 'Pay later']] as const).map(([value, label]) => (
                                  <button
                                    key={value}
                                    type="button"
                                    onClick={() => setCompletePaid(value)}
                                    className={`flex-1 py-2.5 rounded-lg text-sm font-semibold border transition-colors ${
                                      completePaid === value
                                        ? 'bg-sky-500 text-white border-sky-500'
                                        : 'bg-white text-slate-500 border-slate-200 hover:border-sky-300'
                                    }`}
                                  >
                                    {label}
                                  </button>
                                ))}
                              </div>
                              {completeError && <p className="text-xs text-red-500">{completeError}</p>}
                              <div className="flex gap-2">
                                <button
                                  onClick={() => completeJob(b)}
                                  disabled={isUpdating}
                                  className="btn-primary py-2.5 px-5 text-sm flex-1 justify-center"
                                >
                                  {isUpdating
                                    ? <><Loader2 className="w-4 h-4 animate-spin" /> Sending invoice...</>
                                    : `Complete & Send ${completePaid === 'paid' ? 'Receipt' : 'Invoice'}`}
                                </button>
                                <button
                                  onClick={() => { setCompletingId(null); setCompleteError(''); }}
                                  className="btn-secondary py-2.5 px-4 text-sm"
                                >
                                  Cancel
                                </button>
                              </div>
                              <p className="text-[11px] text-slate-400">
                                The customer gets a {completePaid === 'paid' ? 'receipt' : 'tax invoice with the amount due'} by email.
                              </p>
                            </div>
                          ) : (
                            /* Action buttons */
                            b.status !== 'completed' && (
                              <div className="flex flex-wrap gap-2 pt-1">
                                {mechStatus === 'pending' && (
                                  <button
                                    onClick={() => startJob(b)}
                                    disabled={isUpdating}
                                    className="btn-primary py-2.5 px-5 text-sm"
                                  >
                                    {isUpdating ? <Loader2 className="w-4 h-4 animate-spin" /> : '🚐 Start Job — Set En Route'}
                                  </button>
                                )}
                                {mechStatus === 'en_route' && (
                                  <button
                                    onClick={() => markArrived(b)}
                                    disabled={isUpdating}
                                    className="btn-primary py-2.5 px-5 text-sm"
                                  >
                                    {isUpdating ? <Loader2 className="w-4 h-4 animate-spin" /> : '📍 Mark Arrived'}
                                  </button>
                                )}
                                {(mechStatus === 'arrived' || mechStatus === 'en_route') && (
                                  <button
                                    onClick={() => {
                                      setCompletingId(b.id);
                                      setCompleteAmount('');
                                      setCompletePaid('paid');
                                      setCompleteError('');
                                    }}
                                    className="btn-secondary py-2.5 px-5 text-sm border-emerald-200 text-emerald-600 hover:bg-emerald-50"
                                  >
                                    ✅ Complete Job...
                                  </button>
                                )}
                              </div>
                            )
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
