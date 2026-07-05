'use client';

import { motion } from 'framer-motion';
import { Phone, Mail, MapPin, Clock } from 'lucide-react';

const info = [
  { icon: Phone, label: 'Phone', value: '(000) 000-0000', href: 'tel:+10000000000' },
  { icon: Mail, label: 'Email', value: 'hello@mobilemech.com', href: 'mailto:hello@mobilemech.com' },
  { icon: MapPin, label: 'Service Area', value: 'City & Surrounding 30mi Radius', href: '#' },
  { icon: Clock, label: 'Hours', value: 'Mon–Sun · 7:00 AM – 8:00 PM', href: '#' },
];

export default function Contact() {
  return (
    <section id="contact" className="relative py-28 px-6">
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-orange-500/20 to-transparent" />

      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-orange-500 text-sm font-semibold tracking-widest uppercase">Get In Touch</span>
          <h2 className="text-4xl lg:text-5xl font-black text-white mt-3 mb-4">
            Contact <span className="gradient-text">Us</span>
          </h2>
          <p className="text-white/40">We're here 7 days a week. Don't hesitate to reach out.</p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Contact info */}
          <div className="space-y-4">
            {info.map((item, i) => {
              const Icon = item.icon;
              return (
                <motion.a
                  key={item.label}
                  href={item.href}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-center gap-5 card-glass rounded-2xl p-5 hover:border-orange-500/30 transition-colors group"
                >
                  <div className="w-12 h-12 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center shrink-0 group-hover:bg-orange-500/20 transition-colors">
                    <Icon className="w-5 h-5 text-orange-500" />
                  </div>
                  <div>
                    <div className="text-white/30 text-xs mb-0.5">{item.label}</div>
                    <div className="text-white font-semibold">{item.value}</div>
                  </div>
                </motion.a>
              );
            })}
          </div>

          {/* Map placeholder */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="card-glass rounded-3xl overflow-hidden h-80 lg:h-auto relative"
          >
            {/* Map placeholder — replace with actual Google Maps embed */}
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center">
                <MapPin className="w-8 h-8 text-orange-500" />
              </div>
              <div className="text-center">
                <p className="text-white font-semibold">Service Area Map</p>
                <p className="text-white/30 text-sm mt-1">Replace with Google Maps embed</p>
              </div>
            </div>
            {/* Grid overlay */}
            <div
              className="absolute inset-0 opacity-20"
              style={{
                backgroundImage: 'linear-gradient(rgba(249,115,22,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(249,115,22,0.1) 1px, transparent 1px)',
                backgroundSize: '40px 40px',
              }}
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
