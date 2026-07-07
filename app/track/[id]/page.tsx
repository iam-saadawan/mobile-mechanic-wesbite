'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Wrench, MapPin, Star, CheckCircle2, Clock, Phone } from 'lucide-react';
import { motion } from 'framer-motion';

type Booking = {
  id: string;
  name: string;
  vehicle: string;
  service: string;
  address: string;
  preferred_date: string;
  preferred_time: string;
  status: string;
};

type LiveJob = {
  id: string;
  mechanic_status: 'booked' | 'en_route' | 'arrived' | 'completed';
  eta_minutes: number;
  updated_at: string;
};

// Live countdown from when the mechanic last set the ETA
function useEtaCountdown(liveJob: LiveJob | null) {
  const [remaining, setRemaining] = useState<number | null>(null);

  useEffect(() => {
    if (!liveJob || liveJob.mechanic_status !== 'en_route') {
      setRemaining(null);
      return;
    }

    function tick() {
      const startedAt = new Date(liveJob!.updated_at).getTime();
      const endsAt = startedAt + liveJob!.eta_minutes * 60_000;
      setRemaining(Math.max(0, Math.round((endsAt - Date.now()) / 1000)));
    }

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [liveJob]);

  return remaining;
}

function formatCountdown(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

const statusSteps = ['booked', 'en_route', 'arrived', 'completed'];
const statusLabels: Record<string, string> = {
  booked: 'Booked',
  en_route: 'En Route',
  arrived: 'Arrived',
  completed: 'Completed',
};

export default function TrackPage() {
  const { id } = useParams<{ id: string }>();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [liveJob, setLiveJob] = useState<LiveJob | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const etaSeconds = useEtaCountdown(liveJob);

  useEffect(() => {
    async function load() {
      const { data: b } = await supabase
        .from('bookings')
        .select('id, name, vehicle, service, address, preferred_date, preferred_time, status')
        .eq('id', id)
        .single();

      if (!b) { setNotFound(true); setLoading(false); return; }
      setBooking(b);

      const { data: j } = await supabase
        .from('live_jobs')
        .select('id, mechanic_status, eta_minutes, updated_at')
        .eq('booking_id', id)
        .maybeSingle();

      setLiveJob(j);
      setLoading(false);
    }

    load();

    // Subscribe to real-time updates on this booking's live job
    const channel = supabase
      .channel(`track-${id}`)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'live_jobs',
        filter: `booking_id=eq.${id}`,
      }, (payload) => {
        setLiveJob(payload.new as LiveJob);
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-10 h-10 border-2 border-sky-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (notFound || !booking) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 text-center px-6">
        <div className="w-16 h-16 rounded-2xl bg-slate-200 flex items-center justify-center mb-4">
          <MapPin className="w-8 h-8 text-slate-400" />
        </div>
        <h1 className="text-xl font-bold text-slate-800 mb-2">Booking Not Found</h1>
        <p className="text-slate-500 text-sm">Check your confirmation email for the correct link.</p>
        <a href="/" className="mt-6 text-sky-500 font-semibold hover:underline">← Back to home</a>
      </div>
    );
  }

  const currentStep = liveJob ? statusSteps.indexOf(liveJob.mechanic_status) : 0;
  const isCompleted = liveJob?.mechanic_status === 'completed';

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-100 px-6 py-4">
        <div className="max-w-lg mx-auto flex items-center justify-between">
          <a href="/" className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-sky-500 flex items-center justify-center">
              <Wrench className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-bold text-slate-800">Mobile<span className="text-sky-500">Mech</span></span>
          </a>
          <a href="tel:+10000000000" className="flex items-center gap-1.5 text-sm font-semibold text-sky-500">
            <Phone className="w-4 h-4" /> Call Us
          </a>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-6 py-10 space-y-5">
        {/* Status card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden"
        >
          <div className={`px-6 py-4 ${isCompleted ? 'bg-emerald-500' : 'bg-sky-500'}`}>
            <p className="text-white/80 text-xs font-semibold uppercase tracking-wide">Live Status</p>
            <h2 className="text-white text-xl font-bold mt-0.5">
              {isCompleted ? 'Job Complete!' : liveJob ? statusLabels[liveJob.mechanic_status] : 'Booking Confirmed'}
            </h2>
          </div>

          <div className="p-6">
            {/* Mechanic info */}
            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl mb-6">
              <div className="w-11 h-11 rounded-xl bg-sky-500 flex items-center justify-center text-white font-bold shrink-0">
                MM
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-800 text-sm">Your Mechanic</span>
                  <span className="flex items-center gap-0.5 text-xs text-amber-500 font-semibold">
                    <Star className="w-3 h-3 fill-amber-400" /> 4.9
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">Certified · Fully Insured</p>
              </div>
              <Wrench className="w-5 h-5 text-slate-300" />
            </div>

            {/* Progress steps */}
            <div className="mb-6">
              <div className="flex items-start justify-between mb-3">
                {statusSteps.map((s, i) => (
                  <div key={s} className="flex flex-col items-center gap-1.5 flex-1">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all duration-500 ${
                      i <= currentStep
                        ? 'bg-sky-500 border-sky-500 text-white'
                        : 'bg-white border-slate-200 text-slate-300'
                    }`}>
                      {i < currentStep ? <CheckCircle2 className="w-4 h-4" /> : <span className="text-xs font-bold">{i + 1}</span>}
                    </div>
                    <span className={`text-[10px] font-semibold text-center leading-tight ${i <= currentStep ? 'text-sky-500' : 'text-slate-300'}`}>
                      {statusLabels[s]}
                    </span>
                  </div>
                ))}
              </div>
              <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <motion.div
                  animate={{ width: `${(currentStep / (statusSteps.length - 1)) * 100}%` }}
                  transition={{ duration: 0.8, ease: 'easeInOut' }}
                  className="h-full bg-sky-500 rounded-full"
                />
              </div>
            </div>

            {/* ETA */}
            {liveJob && !isCompleted && liveJob.mechanic_status === 'en_route' && etaSeconds !== null && (
              <div className="flex items-center justify-between p-3 bg-sky-50 rounded-xl border border-sky-100">
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Clock className="w-4 h-4 text-sky-500" />
                  {etaSeconds > 0 ? 'Arriving in' : 'Arriving'}
                </div>
                <span className="text-lg font-extrabold text-sky-600 tabular-nums" suppressHydrationWarning>
                  {etaSeconds > 0 ? formatCountdown(etaSeconds) : 'any moment'}
                </span>
              </div>
            )}

            {isCompleted && (
              <div className="flex items-center gap-3 p-3 bg-emerald-50 rounded-xl border border-emerald-100">
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                <p className="text-sm font-semibold text-emerald-700">Your job is complete. Thank you for choosing MobileMech!</p>
              </div>
            )}
          </div>
        </motion.div>

        {/* Booking details card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6"
        >
          <h3 className="font-bold text-slate-800 mb-4">Booking Details</h3>
          <div className="space-y-3">
            {[
              { label: 'Service', value: booking.service },
              { label: 'Vehicle', value: booking.vehicle },
              { label: 'Date & Time', value: `${booking.preferred_date} at ${booking.preferred_time}` },
              { label: 'Location', value: booking.address },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between text-sm">
                <span className="text-slate-400 font-medium">{label}</span>
                <span className="text-slate-700 font-semibold text-right max-w-[60%]">{value}</span>
              </div>
            ))}
          </div>
        </motion.div>

        <p className="text-center text-slate-400 text-xs">
          Questions? Call us at <a href="tel:+10000000000" className="text-sky-500 font-semibold">(000) 000-0000</a>
        </p>
      </div>
    </div>
  );
}
