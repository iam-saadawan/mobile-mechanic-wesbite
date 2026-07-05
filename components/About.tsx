'use client';

import { motion } from 'framer-motion';
import { Award, Clock, Shield, Users } from 'lucide-react';

const stats = [
  { icon: Clock, value: '10+', label: 'Years Experience' },
  { icon: Users, value: '500+', label: 'Happy Customers' },
  { icon: Award, value: '5★', label: 'Average Rating' },
  { icon: Shield, value: '100%', label: 'Satisfaction Rate' },
];

export default function About() {
  return (
    <section id="about" className="relative py-28 px-6">
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-orange-500/20 to-transparent" />

      <div className="max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left: Stats card */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative"
          >
            {/* Main card */}
            <div className="card-glass rounded-3xl p-10">
              {/* Avatar placeholder */}
              <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-orange-500 to-orange-700 flex items-center justify-center text-4xl font-black text-white mb-6">
                MM
              </div>
              <h3 className="text-white text-2xl font-bold mb-1">Your Mechanic</h3>
              <p className="text-orange-400 text-sm font-medium mb-4">Certified Mobile Mechanic</p>
              <p className="text-white/40 text-sm leading-relaxed">
                With over 10 years under the bonnet, I've fixed everything from minor faults to full engine rebuilds.
                I started this mobile service because I hate seeing people get ripped off at dealerships.
                You deserve honest, quality work at a fair price — brought straight to your door.
              </p>

              <div className="mt-6 flex gap-3">
                <span className="px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 text-xs">ASE Certified</span>
                <span className="px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 text-xs">Fully Insured</span>
                <span className="px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 text-xs">All Makes & Models</span>
              </div>
            </div>

            {/* Floating orange accent */}
            <div className="absolute -bottom-6 -right-6 w-32 h-32 rounded-2xl bg-orange-500/10 border border-orange-500/10 -z-10" />
            <div className="absolute -top-6 -left-6 w-20 h-20 rounded-xl bg-orange-500/5 border border-orange-500/10 -z-10" />
          </motion.div>

          {/* Right: Text + stats */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <span className="text-orange-500 text-sm font-semibold tracking-widest uppercase">About Us</span>
            <h2 className="text-4xl lg:text-5xl font-black text-white mt-3 mb-6">
              The Mechanic That <span className="gradient-text">Comes To You</span>
            </h2>
            <p className="text-white/40 leading-relaxed mb-8">
              No more waiting rooms. No more tow trucks. No more surprise invoices.
              I bring the full workshop experience directly to wherever you are — armed with professional-grade tools,
              genuine parts, and the expertise to get you moving again fast.
            </p>

            {/* Stats grid */}
            <div className="grid grid-cols-2 gap-4">
              {stats.map((s, i) => {
                const Icon = s.icon;
                return (
                  <motion.div
                    key={s.label}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                    className="card-glass rounded-2xl p-5 flex items-center gap-4"
                  >
                    <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5 text-orange-500" />
                    </div>
                    <div>
                      <div className="text-white font-black text-xl">{s.value}</div>
                      <div className="text-white/30 text-xs">{s.label}</div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
