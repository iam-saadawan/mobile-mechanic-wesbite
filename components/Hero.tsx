'use client';

import { motion } from 'framer-motion';
import { ArrowRight, Phone, MapPin, CheckCircle, CalendarCheck } from 'lucide-react';
import TrackingCard from './TrackingCard';

const trustBadges = [
  { icon: MapPin, text: 'We Come To You' },
  { icon: CheckCircle, text: 'Upfront Quotes' },
  { icon: CalendarCheck, text: 'Open 7 Days' },
];

const promises = [
  { value: 'Door-to-door', label: 'Home, work or roadside' },
  { value: 'Upfront quotes', label: 'Fixed price before we start' },
  { value: '7 days', label: 'Weekends included' },
  { value: 'All makes', label: 'Every model welcome' },
];

export default function Hero() {
  return (
    <section className="relative min-h-screen flex items-center bg-white overflow-hidden pt-16">
      {/* Blueprint grid */}
      <div aria-hidden className="absolute inset-0 blueprint pointer-events-none" />

      {/* Subtle blue blob top-right */}
      <div
        aria-hidden
        className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(circle, #e0f2fe 0%, transparent 70%)',
          transform: 'translate(30%, -30%)',
        }}
      />
      {/* Subtle blob bottom-left */}
      <div
        aria-hidden
        className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(circle, #f0f9ff 0%, transparent 70%)',
          transform: 'translate(-30%, 30%)',
        }}
      />

      <div className="relative max-w-6xl mx-auto px-6 py-20 w-full grid lg:grid-cols-2 gap-16 items-center">
        {/* Left */}
        <div>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="section-label"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-sky-500 inline-block animate-pulse" />
            Mobile Mechanic — Perth
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08 }}
            className="text-5xl lg:text-[64px] font-extrabold leading-[1.06] tracking-tight text-slate-900 mb-6"
          >
            Your mechanic,{' '}
            <span className="text-sky-500 accent-underline">delivered</span>{' '}
            to your door.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="text-lg text-slate-500 leading-relaxed mb-9 max-w-lg"
          >
            Skip the garage. We bring the full workshop to your home, office,
            or roadside — with a fixed quote before any work starts.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.22 }}
            className="flex flex-wrap gap-3 mb-10"
          >
            <a href="#booking" className="btn-primary">
              Book a Mechanic
              <ArrowRight className="w-4 h-4" />
            </a>
            <a href="tel:+10000000000" className="btn-secondary">
              <Phone className="w-4 h-4" />
              Call Now — Free
            </a>
          </motion.div>

          {/* Trust badges */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.35 }}
            className="flex flex-wrap gap-5"
          >
            {trustBadges.map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-2 text-sm text-slate-500 font-medium">
                <Icon className="w-4 h-4 text-sky-500" />
                {text}
              </div>
            ))}
          </motion.div>
        </div>

        {/* Right — live tracking preview */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="flex justify-center lg:justify-end"
        >
          <TrackingCard />
        </motion.div>
      </div>

      {/* Promise strip */}
      <div className="absolute bottom-0 left-0 right-0 border-t border-slate-100 bg-white/80 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-6 py-4 grid grid-cols-2 md:grid-cols-4 gap-4">
          {promises.map((s) => (
            <div key={s.value} className="text-center">
              <div className="text-lg font-extrabold text-sky-600">{s.value}</div>
              <div className="text-xs text-slate-500 font-medium mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
