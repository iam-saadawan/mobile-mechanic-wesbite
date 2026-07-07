'use client';

import { motion } from 'framer-motion';
import { MapPin, DollarSign, Clock, ShieldCheck } from 'lucide-react';

const reasons = [
  {
    icon: MapPin,
    title: 'We Come To You',
    desc: 'No towing, no waiting rooms. We fix your car at your home, office, or wherever you\'re stranded — 7 days a week.',
    color: 'sky',
  },
  {
    icon: DollarSign,
    title: 'Upfront, Fair Pricing',
    desc: 'You get a clear quote before any work starts. No surprises, no hidden fees — what we quote is what you pay.',
    color: 'emerald',
  },
  {
    icon: Clock,
    title: 'Book Around Your Life',
    desc: 'Open 7 days a week with time slots that fit your schedule — early mornings, lunch breaks, or weekends.',
    color: 'violet',
  },
  {
    icon: ShieldCheck,
    title: 'Track Every Step',
    desc: 'After booking you get a live tracking link — see when your mechanic is en route, their ETA, and job progress in real time.',
    color: 'amber',
  },
];

const colourMap: Record<string, string> = {
  sky: 'bg-sky-50 text-sky-500',
  emerald: 'bg-emerald-50 text-emerald-500',
  violet: 'bg-violet-50 text-violet-500',
  amber: 'bg-amber-50 text-amber-500',
};

export default function WhyUs() {
  return (
    <section className="py-24 px-6 section-alt">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <div className="section-label justify-center">Why MobileMech</div>
          <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight">
            The smarter way to get your car fixed
          </h2>
          <p className="text-slate-500 mt-3 max-w-xl mx-auto">
            We built this service around one idea — your time is valuable. Here's how we're different.
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {reasons.map((r, i) => {
            const Icon = r.icon;
            return (
              <motion.div
                key={r.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="card p-6 rounded-2xl"
              >
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 ${colourMap[r.color]}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-slate-800 text-base mb-2">{r.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{r.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
