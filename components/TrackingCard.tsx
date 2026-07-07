'use client';

import { motion } from 'framer-motion';
import { Wrench, MapPin, BellRing, Clock, ReceiptText } from 'lucide-react';
import { useEffect, useState } from 'react';

const steps = ['Booked', 'En Route', 'Arrived'];

// Animated preview of the live tracking every customer gets after booking.
export default function TrackingCard() {
  const [step, setStep] = useState(1);
  const [eta, setEta] = useState(12);

  useEffect(() => {
    const interval = setInterval(() => {
      setEta((e) => (e > 1 ? e - 1 : 12));
      if (eta === 1) setStep((s) => (s < 2 ? s + 1 : 0));
    }, 1200);
    return () => clearInterval(interval);
  }, [eta]);

  return (
    <div className="relative w-full max-w-sm">
      {/* Floating badge top-left */}
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
        className="absolute -top-5 -left-6 z-10 bg-white rounded-xl shadow-lg border border-slate-100 px-4 py-2.5 flex items-center gap-2.5"
      >
        <div className="w-8 h-8 rounded-lg bg-sky-50 flex items-center justify-center">
          <BellRing className="w-4 h-4 text-sky-500" />
        </div>
        <div>
          <div className="text-xs font-bold text-slate-800">Live ETA Updates</div>
          <div className="text-[11px] text-slate-400">Track your mechanic in real time</div>
        </div>
      </motion.div>

      {/* Floating badge bottom-right */}
      <motion.div
        animate={{ y: [0, 6, 0] }}
        transition={{ repeat: Infinity, duration: 3.5, ease: 'easeInOut', delay: 0.5 }}
        className="absolute -bottom-4 -right-6 z-10 bg-white rounded-xl shadow-lg border border-slate-100 px-4 py-2.5 flex items-center gap-2.5"
      >
        <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center">
          <ReceiptText className="w-4 h-4 text-emerald-500" />
        </div>
        <div>
          <div className="text-xs font-bold text-slate-800">Upfront Quotes</div>
          <div className="text-[11px] text-slate-400">No hidden charges</div>
        </div>
      </motion.div>

      {/* Main card */}
      <div className="card rounded-2xl p-6 shadow-xl border-slate-200">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div>
            <p className="text-xs text-slate-400 font-medium uppercase tracking-wide">Live Status</p>
            <h3 className="text-base font-bold text-slate-800 mt-0.5">Mechanic On The Way</h3>
          </div>
          <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Active
          </span>
        </div>

        {/* Mechanic info */}
        <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl mb-5">
          <div className="w-11 h-11 rounded-xl bg-sky-500 flex items-center justify-center text-white shrink-0">
            <Wrench className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <span className="font-semibold text-slate-800 text-sm">Your Mechanic</span>
            <p className="text-xs text-slate-400 mt-0.5">Fully equipped van · comes to you</p>
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wide text-sky-500 bg-sky-50 px-2 py-1 rounded-md">
            Preview
          </span>
        </div>

        {/* Progress steps */}
        <div className="mb-5">
          <div className="flex items-center justify-between mb-2">
            {steps.map((s, i) => (
              <div key={s} className="flex flex-col items-center gap-1">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all duration-500 ${
                    i <= step
                      ? 'bg-sky-500 border-sky-500 text-white'
                      : 'bg-white border-slate-200 text-slate-400'
                  }`}
                >
                  {i <= step ? '✓' : i + 1}
                </div>
                <span className={`text-[10px] font-semibold ${i <= step ? 'text-sky-500' : 'text-slate-400'}`}>
                  {s}
                </span>
              </div>
            ))}
          </div>
          {/* Progress bar */}
          <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <motion.div
              animate={{ width: `${(step / (steps.length - 1)) * 100}%` }}
              transition={{ duration: 0.6, ease: 'easeInOut' }}
              className="h-full bg-sky-500 rounded-full"
            />
          </div>
        </div>

        {/* ETA */}
        <div className="flex items-center justify-between p-3 bg-sky-50 rounded-xl">
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <MapPin className="w-4 h-4 text-sky-500" />
            Estimated arrival
          </div>
          <motion.span
            key={eta}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-sm font-extrabold text-sky-600 tabular-nums"
          >
            {eta} min
          </motion.span>
        </div>

        <p className="flex items-center gap-1.5 text-[11px] text-slate-400 mt-3">
          <Clock className="w-3 h-3" />
          Every booking includes a live tracking link like this.
        </p>
      </div>
    </div>
  );
}
