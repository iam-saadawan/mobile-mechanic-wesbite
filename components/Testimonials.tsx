'use client';

import { motion } from 'framer-motion';
import { Star } from 'lucide-react';

const reviews = [
  {
    name: 'Sarah M.',
    location: 'Downtown',
    rating: 5,
    text: 'Battery died on the highway at 7am. He was there in 25 minutes and had me back on the road before 8. Absolute lifesaver.',
    car: 'Honda Civic 2021',
  },
  {
    name: 'James T.',
    location: 'Westside',
    rating: 5,
    text: 'Didn\'t want to pay dealership prices for brakes. Called this guy and he came to my house, did both front rotors and pads in under 2 hours. Great value.',
    car: 'Ford F-150 2019',
  },
  {
    name: 'Priya K.',
    location: 'Northgate',
    rating: 5,
    text: 'Check engine light came on and I panicked. He ran the diagnostics on the spot, explained everything clearly, and fixed the issue same day. 10/10.',
    car: 'Toyota Corolla 2020',
  },
  {
    name: 'Marcus W.',
    location: 'City Centre',
    rating: 5,
    text: 'Honest, reliable, and genuinely knows his stuff. No upselling, no BS — just fixed what needed fixing. I won\'t go anywhere else.',
    car: 'BMW 3 Series 2018',
  },
  {
    name: 'Emily R.',
    location: 'Suburbs',
    rating: 5,
    text: 'He came to my workplace during lunch break to do an oil change. Super convenient and the price was lower than any garage I\'ve used.',
    car: 'Mazda CX-5 2022',
  },
  {
    name: 'David L.',
    location: 'East End',
    rating: 5,
    text: 'Flat tyre in a car park on a Sunday. I thought I\'d be stuck all day. He arrived in 30 mins and sorted it — on a Sunday! Amazing service.',
    car: 'Volkswagen Golf 2020',
  },
];

export default function Testimonials() {
  return (
    <section id="reviews" className="relative py-28 px-6 overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-orange-500/20 to-transparent" />

      {/* Background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 right-0 w-[500px] h-[500px] bg-orange-500/4 blur-[120px] rounded-full" />
      </div>

      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-orange-500 text-sm font-semibold tracking-widest uppercase">Real Reviews</span>
          <h2 className="text-4xl lg:text-5xl font-black text-white mt-3 mb-4">
            What Customers <span className="gradient-text">Say</span>
          </h2>
          <div className="flex items-center justify-center gap-1 text-orange-500">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="w-5 h-5 fill-orange-500" />
            ))}
            <span className="text-white/40 text-sm ml-2">5.0 average · 200+ reviews</span>
          </div>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {reviews.map((r, i) => (
            <motion.div
              key={r.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.07 }}
              className="card-glass rounded-2xl p-6 flex flex-col gap-4"
            >
              {/* Stars */}
              <div className="flex gap-0.5">
                {[...Array(r.rating)].map((_, j) => (
                  <Star key={j} className="w-4 h-4 fill-orange-500 text-orange-500" />
                ))}
              </div>

              {/* Quote */}
              <p className="text-white/60 text-sm leading-relaxed flex-1">"{r.text}"</p>

              {/* Author */}
              <div className="flex items-center gap-3 pt-2 border-t border-white/5">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-orange-500 to-orange-700 flex items-center justify-center text-white font-bold text-sm">
                  {r.name[0]}
                </div>
                <div>
                  <div className="text-white font-semibold text-sm">{r.name}</div>
                  <div className="text-white/30 text-xs">{r.car} · {r.location}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
