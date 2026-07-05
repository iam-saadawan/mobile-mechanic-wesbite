'use client';

import { motion } from 'framer-motion';
import { Battery, Wrench, Thermometer, Gauge, Zap, Settings, AlertTriangle, Wind } from 'lucide-react';

const services = [
  {
    icon: Battery,
    title: 'Battery Replacement',
    desc: 'Dead battery? We bring and fit a new one on-site. No towing needed.',
    price: 'From $89',
    popular: false,
  },
  {
    icon: Wrench,
    title: 'Brake Repair',
    desc: 'Full brake inspection, pad & rotor replacement wherever you are.',
    price: 'From $149',
    popular: true,
  },
  {
    icon: Thermometer,
    title: 'Engine Diagnostics',
    desc: 'Check engine light? We run full OBD-II diagnostics on the spot.',
    price: 'From $69',
    popular: false,
  },
  {
    icon: Gauge,
    title: 'Oil Change',
    desc: 'Quick oil & filter change at your home, office, or roadside.',
    price: 'From $59',
    popular: false,
  },
  {
    icon: Zap,
    title: 'Electrical Faults',
    desc: 'Wiring issues, starter motor, alternator — diagnosed and fixed fast.',
    price: 'From $99',
    popular: false,
  },
  {
    icon: Settings,
    title: 'Tyre Change',
    desc: 'Flat tyre or need a seasonal swap? We handle it all on-site.',
    price: 'From $49',
    popular: false,
  },
  {
    icon: AlertTriangle,
    title: 'Emergency Callout',
    desc: 'Broken down on the highway? Our priority emergency service gets to you first.',
    price: 'From $120',
    popular: false,
  },
  {
    icon: Wind,
    title: 'AC Service',
    desc: 'Regas, leak check, and compressor inspection — stay cool all summer.',
    price: 'From $110',
    popular: false,
  },
];

export default function Services() {
  return (
    <section id="services" className="relative py-28 px-6">
      {/* Background accent */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-24 bg-gradient-to-b from-transparent to-orange-500/40" />

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <span className="text-orange-500 text-sm font-semibold tracking-widest uppercase">What We Fix</span>
          <h2 className="text-4xl lg:text-5xl font-black text-white mt-3 mb-4">
            Services & <span className="gradient-text">Pricing</span>
          </h2>
          <p className="text-white/40 max-w-md mx-auto">
            Transparent pricing, no hidden fees. All labour and parts included in the quoted price.
          </p>
        </motion.div>

        {/* Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {services.map((s, i) => {
            const Icon = s.icon;
            return (
              <motion.div
                key={s.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className={`relative card-glass rounded-2xl p-6 group cursor-pointer ${
                  s.popular ? 'border-orange-500/40 shadow-lg shadow-orange-500/10' : ''
                }`}
              >
                {s.popular && (
                  <span className="absolute -top-3 left-5 px-3 py-1 rounded-full bg-orange-500 text-white text-xs font-bold">
                    Most Popular
                  </span>
                )}

                <div className="w-11 h-11 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center mb-4 group-hover:bg-orange-500/20 transition-colors">
                  <Icon className="w-5 h-5 text-orange-500" />
                </div>

                <h3 className="text-white font-bold text-base mb-2">{s.title}</h3>
                <p className="text-white/40 text-sm leading-relaxed mb-4">{s.desc}</p>
                <div className="text-orange-400 font-bold text-sm">{s.price}</div>

                {/* Hover glow */}
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-orange-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
              </motion.div>
            );
          })}
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center text-white/30 text-sm mt-8"
        >
          Don't see your issue? <a href="#contact" className="text-orange-400 hover:underline">Get in touch</a> — we handle most car problems.
        </motion.p>
      </div>
    </section>
  );
}
