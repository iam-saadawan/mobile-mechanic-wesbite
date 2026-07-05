'use client';

import { motion } from 'framer-motion';
import { ClipboardList, MapPin, CheckCircle } from 'lucide-react';

const steps = [
  {
    icon: ClipboardList,
    step: '01',
    title: 'Book Online or Call',
    desc: 'Fill in our quick booking form or give us a call. Tell us your car issue and location — we\'ll confirm within minutes.',
  },
  {
    icon: MapPin,
    step: '02',
    title: 'We Come To You',
    desc: 'Our mechanic heads straight to you — whether you\'re at home, work, or stuck on the roadside.',
  },
  {
    icon: CheckCircle,
    step: '03',
    title: 'Car Fixed, You\'re Rolling',
    desc: 'We diagnose, fix, and test everything on-site. Pay only after the job is done to your satisfaction.',
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="relative py-28 px-6">
      {/* Horizontal rule */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-orange-500/20 to-transparent" />

      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-orange-500 text-sm font-semibold tracking-widest uppercase">Simple Process</span>
          <h2 className="text-4xl lg:text-5xl font-black text-white mt-3">
            How It <span className="gradient-text">Works</span>
          </h2>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8 relative">
          {/* Connector line */}
          <div className="hidden md:block absolute top-14 left-1/3 right-1/3 h-px bg-gradient-to-r from-orange-500/30 via-orange-500/60 to-orange-500/30" />

          {steps.map((s, i) => {
            const Icon = s.icon;
            return (
              <motion.div
                key={s.step}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.15 }}
                className="relative text-center"
              >
                {/* Step number */}
                <div className="relative inline-flex items-center justify-center w-28 h-28 mb-8">
                  <div className="absolute inset-0 rounded-full bg-orange-500/10 border border-orange-500/20 animate-pulse" style={{ animationDelay: `${i * 0.3}s` }} />
                  <div className="absolute inset-3 rounded-full bg-orange-500/5 border border-orange-500/10" />
                  <div className="relative z-10 w-16 h-16 rounded-full bg-[#0a0a0a] border-2 border-orange-500 flex items-center justify-center shadow-lg shadow-orange-500/20">
                    <Icon className="w-6 h-6 text-orange-500" />
                  </div>
                  <span className="absolute -top-1 -right-1 w-7 h-7 rounded-full bg-orange-500 text-white text-xs font-black flex items-center justify-center">
                    {i + 1}
                  </span>
                </div>

                <h3 className="text-white font-bold text-xl mb-3">{s.title}</h3>
                <p className="text-white/40 leading-relaxed">{s.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
