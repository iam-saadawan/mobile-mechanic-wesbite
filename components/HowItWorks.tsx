'use client';

import { motion } from 'framer-motion';
import { ClipboardList, Navigation, CheckCircle2 } from 'lucide-react';

const steps = [
  {
    icon: ClipboardList,
    step: '01',
    title: 'Book Online or Call',
    desc: 'Fill in our quick form or call us directly. Describe the issue and drop your location — we confirm within 15 minutes.',
  },
  {
    icon: Navigation,
    step: '02',
    title: 'We Drive To You',
    desc: 'Your mechanic heads straight to your location with a fully-stocked van. No towing, no waiting rooms.',
  },
  {
    icon: CheckCircle2,
    step: '03',
    title: 'Fixed & Back On The Road',
    desc: 'We diagnose, fix, and test everything on-site. Pay only once the job is done and you\'re happy.',
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="py-24 px-6 section-alt">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <div className="section-label justify-center">Simple Process</div>
          <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight">
            How it works
          </h2>
          <p className="text-slate-500 mt-3">Three steps and you're done.</p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6 relative">
          {/* Connector */}
          <div className="hidden md:block absolute top-12 left-[calc(33%+24px)] right-[calc(33%+24px)] h-px border-t-2 border-dashed border-sky-200" />

          {steps.map((s, i) => {
            const Icon = s.icon;
            return (
              <motion.div
                key={s.step}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.12 }}
                className="flex flex-col items-center text-center"
              >
                <div className="relative mb-6">
                  <div className="w-24 h-24 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-center">
                    <Icon className="w-8 h-8 text-sky-500" />
                  </div>
                  <span className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-sky-500 text-white text-xs font-black flex items-center justify-center shadow-md">
                    {i + 1}
                  </span>
                </div>
                <h3 className="font-bold text-slate-800 text-lg mb-2">{s.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed max-w-xs">{s.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
