'use client';

import { useEffect, useRef, Suspense } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Shield, Clock, Star } from 'lucide-react';
import dynamic from 'next/dynamic';

const VanScene = dynamic(() => import('./VanScene'), { ssr: false });

const badges = [
  { icon: Shield, label: 'Fully Insured' },
  { icon: Clock, label: '24/7 Available' },
  { icon: Star, label: '5-Star Rated' },
];

export default function Hero() {
  return (
    <section className="relative min-h-screen flex items-center hero-grid overflow-hidden">
      {/* Radial glow background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full bg-orange-500/5 blur-[120px]" />
        <div className="absolute top-1/4 right-1/4 w-[400px] h-[400px] rounded-full bg-orange-600/5 blur-[80px]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 pt-32 pb-20 w-full">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left: Text */}
          <div>
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-orange-500/30 bg-orange-500/10 text-orange-400 text-sm font-medium mb-6"
            >
              <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
              Professional Mobile Mechanic — We Come To You
            </motion.div>

            {/* Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-5xl lg:text-7xl font-black leading-[1.05] tracking-tight text-white mb-6"
            >
              Your Car Fixed
              <br />
              <span className="gradient-text">Wherever You Are</span>
            </motion.h1>

            {/* Sub */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-lg text-white/50 leading-relaxed mb-10 max-w-md"
            >
              Broke down on the road? Don't stress. Our fully-equipped mobile workshop comes to you — fast, reliable, and at a fair price.
            </motion.p>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex flex-wrap gap-4 mb-12"
            >
              <a
                href="#booking"
                className="group inline-flex items-center gap-2 px-7 py-4 rounded-full bg-orange-500 hover:bg-orange-400 text-white font-bold text-base transition-all duration-200 hover:shadow-2xl hover:shadow-orange-500/40 hover:-translate-y-0.5"
              >
                Book a Mechanic
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </a>
              <a
                href="tel:+10000000000"
                className="inline-flex items-center gap-2 px-7 py-4 rounded-full border border-white/10 hover:border-orange-500/40 text-white/70 hover:text-white font-semibold text-base transition-all duration-200 hover:-translate-y-0.5"
              >
                Call Now — It's Free
              </a>
            </motion.div>

            {/* Trust badges */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="flex flex-wrap gap-6"
            >
              {badges.map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-center gap-2 text-sm text-white/40">
                  <Icon className="w-4 h-4 text-orange-500" />
                  {label}
                </div>
              ))}
            </motion.div>
          </div>

          {/* Right: 3D Scene */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative h-[500px] lg:h-[600px]"
          >
            <Suspense fallback={<VanFallback />}>
              <VanScene />
            </Suspense>

            {/* Floating stat cards */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.8, duration: 0.5 }}
              className="absolute bottom-16 left-0 card-glass rounded-2xl px-5 py-4"
            >
              <div className="text-3xl font-black text-orange-500">500+</div>
              <div className="text-xs text-white/50 mt-0.5">Jobs Completed</div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 1, duration: 0.5 }}
              className="absolute top-16 right-0 card-glass rounded-2xl px-5 py-4"
            >
              <div className="text-3xl font-black text-orange-500">30min</div>
              <div className="text-xs text-white/50 mt-0.5">Avg Response Time</div>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Bottom fade */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#0a0a0a] to-transparent pointer-events-none" />
    </section>
  );
}

function VanFallback() {
  return (
    <div className="w-full h-full flex items-center justify-center">
      <div className="w-32 h-32 rounded-full border-2 border-orange-500/20 border-t-orange-500 animate-spin" />
    </div>
  );
}
