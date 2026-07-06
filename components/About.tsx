'use client';

import { motion } from 'framer-motion';
import { BadgeCheck, Wrench, Car, Users } from 'lucide-react';

const credentials = [
  { icon: BadgeCheck, label: 'ASE Certified Mechanic' },
  { icon: Wrench,     label: '10+ Years Experience' },
  { icon: Car,        label: 'All Makes & Models' },
  { icon: Users,      label: 'Background Checked' },
];

export default function About() {
  return (
    <section id="about" className="py-24 px-6 bg-white">
      <div className="max-w-6xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left — Visual */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55 }}
            className="relative"
          >
            {/* Photo placeholder */}
            <div className="rounded-2xl bg-sky-50 border border-sky-100 h-80 flex flex-col items-center justify-center gap-3">
              <div className="w-20 h-20 rounded-2xl bg-sky-500 flex items-center justify-center text-white text-3xl font-black">
                MM
              </div>
              <p className="text-slate-400 text-sm">Replace with your mechanic's photo</p>
            </div>

            {/* Floating cred cards */}
            <motion.div
              animate={{ y: [0, -5, 0] }}
              transition={{ repeat: Infinity, duration: 3 }}
              className="absolute -bottom-5 -right-5 bg-white rounded-xl border border-slate-200 shadow-lg px-4 py-3"
            >
              <div className="text-2xl font-extrabold text-sky-500">500+</div>
              <div className="text-xs text-slate-500 font-medium">Happy customers</div>
            </motion.div>

            <motion.div
              animate={{ y: [0, 5, 0] }}
              transition={{ repeat: Infinity, duration: 3.5, delay: 0.4 }}
              className="absolute -top-5 -left-5 bg-white rounded-xl border border-slate-200 shadow-lg px-4 py-3"
            >
              <div className="text-2xl font-extrabold text-emerald-500">10+</div>
              <div className="text-xs text-slate-500 font-medium">Years experience</div>
            </motion.div>
          </motion.div>

          {/* Right — Text */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55 }}
          >
            <div className="section-label">About Us</div>
            <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight mb-5">
              A mechanic you can actually trust
            </h2>
            <p className="text-slate-500 leading-relaxed mb-4">
              I started MobileMech because I was tired of watching people overpay at dealerships
              for basic repairs. With a fully-equipped van and over a decade of hands-on experience,
              I bring the same quality work straight to your driveway — at a fraction of the cost.
            </p>
            <p className="text-slate-500 leading-relaxed mb-8">
              Every job comes with upfront pricing, no upselling, and a 90-day guarantee on all
              parts and labour. My reputation is built on honesty — and keeping your car running.
            </p>

            {/* Credentials */}
            <div className="grid grid-cols-2 gap-3">
              {credentials.map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                  <div className="w-8 h-8 rounded-lg bg-sky-100 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-sky-500" />
                  </div>
                  <span className="text-sm font-semibold text-slate-700">{label}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
