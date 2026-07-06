'use client';

import { motion } from 'framer-motion';
import { Battery, Wrench, Thermometer, Gauge, Zap, Settings, AlertTriangle, Wind } from 'lucide-react';

const services = [
  { icon: Wrench,       title: 'Brake Repair',        desc: 'Pads, rotors, callipers — full brake service at your location.',  price: 'From $149', highlight: true  },
  { icon: Battery,      title: 'Battery Replacement', desc: 'Dead battery? We supply and fit a new one on the spot.',           price: 'From $89',  highlight: false },
  { icon: Thermometer,  title: 'Engine Diagnostics',  desc: 'Full OBD-II scan. We find the fault, tell you the cost, you decide.', price: 'From $69', highlight: false },
  { icon: Gauge,        title: 'Oil & Filter Change',  desc: 'Quick, clean oil service — at home or at work.',                 price: 'From $59',  highlight: false },
  { icon: Zap,          title: 'Electrical Faults',   desc: 'Alternator, starter motor, wiring — diagnosed and fixed.',        price: 'From $99',  highlight: false },
  { icon: Settings,     title: 'Tyre Change',          desc: 'Flat tyre or seasonal swap — sorted on the spot.',               price: 'From $49',  highlight: false },
  { icon: AlertTriangle,'title': 'Emergency Callout',  desc: 'Broken down on the road? We prioritise emergency calls.',        price: 'From $120', highlight: false },
  { icon: Wind,         title: 'AC Service',           desc: 'Regas, leak check, compressor inspection — stay cool.',          price: 'From $110', highlight: false },
];

export default function Services() {
  return (
    <section id="services" className="py-24 px-6 bg-white">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-12"
        >
          <div>
            <div className="section-label">What We Fix</div>
            <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight">
              Services & Pricing
            </h2>
          </div>
          <p className="text-slate-500 max-w-sm text-sm leading-relaxed">
            All prices include parts and labour. You get a fixed quote before we start — no surprises.
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {services.map((s, i) => {
            const Icon = s.icon;
            return (
              <motion.div
                key={s.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                className={`card rounded-2xl p-5 relative ${
                  s.highlight ? 'border-sky-200 ring-1 ring-sky-200' : ''
                }`}
              >
                {s.highlight && (
                  <span className="absolute -top-2.5 left-4 text-[11px] font-bold bg-sky-500 text-white px-2.5 py-0.5 rounded-full">
                    Most Requested
                  </span>
                )}
                <div className="w-10 h-10 rounded-xl bg-sky-50 flex items-center justify-center mb-3">
                  <Icon className="w-5 h-5 text-sky-500" />
                </div>
                <h3 className="font-bold text-slate-800 text-sm mb-1.5">{s.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed mb-3">{s.desc}</p>
                <div className="text-sky-600 font-bold text-sm">{s.price}</div>
              </motion.div>
            );
          })}
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center text-slate-400 text-sm mt-8"
        >
          Don't see your issue?{' '}
          <a href="#contact" className="text-sky-500 font-semibold hover:underline">
            Get in touch
          </a>{' '}
          — we handle most car problems.
        </motion.p>
      </div>
    </section>
  );
}
