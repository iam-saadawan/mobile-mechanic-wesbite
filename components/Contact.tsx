'use client';

import { motion } from 'framer-motion';
import { Phone, Mail, MapPin, Clock } from 'lucide-react';

const info = [
  { icon: Phone,  label: 'Phone',        value: '(000) 000-0000',              href: 'tel:+10000000000' },
  { icon: Mail,   label: 'Email',        value: 'hello@mobilemech.com',         href: 'mailto:hello@mobilemech.com' },
  { icon: MapPin, label: 'Service Area', value: 'City & 30-mile radius',        href: '#' },
  { icon: Clock,  label: 'Hours',        value: 'Mon – Sun · 7 AM – 8 PM',      href: '#' },
];

export default function Contact() {
  return (
    <section id="contact" className="py-24 px-6 bg-white">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <div className="section-label justify-center">Get In Touch</div>
          <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight">
            We're here 7 days a week
          </h2>
          <p className="text-slate-500 mt-3 max-w-md mx-auto">
            Call, email, or book online — we'll get back to you fast.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-8 items-start">
          {/* Contact cards */}
          <div className="grid sm:grid-cols-2 gap-4">
            {info.map((item, i) => {
              const Icon = item.icon;
              return (
                <motion.a
                  key={item.label}
                  href={item.href}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08 }}
                  className="card p-5 rounded-2xl flex items-start gap-4 group"
                >
                  <div className="w-10 h-10 rounded-xl bg-sky-50 flex items-center justify-center shrink-0 group-hover:bg-sky-100 transition-colors">
                    <Icon className="w-5 h-5 text-sky-500" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 font-medium mb-0.5">{item.label}</p>
                    <p className="text-sm font-semibold text-slate-800">{item.value}</p>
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
            className="card rounded-2xl overflow-hidden h-64 relative flex items-center justify-center bg-sky-50"
          >
            <div
              className="absolute inset-0"
              style={{
                backgroundImage: 'linear-gradient(rgba(14,165,233,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(14,165,233,0.06) 1px, transparent 1px)',
                backgroundSize: '32px 32px',
              }}
            />
            <div className="relative text-center">
              <div className="w-12 h-12 rounded-xl bg-white border border-sky-100 shadow flex items-center justify-center mx-auto mb-3">
                <MapPin className="w-6 h-6 text-sky-500" />
              </div>
              <p className="font-semibold text-slate-700 text-sm">Service Area Map</p>
              <p className="text-slate-400 text-xs mt-1">Embed Google Maps here</p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
