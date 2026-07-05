'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Calendar, MapPin, Car, MessageSquare, CheckCircle, Loader2 } from 'lucide-react';

const schema = z.object({
  name: z.string().min(2, 'Enter your full name'),
  phone: z.string().min(8, 'Enter a valid phone number'),
  email: z.string().email('Enter a valid email'),
  address: z.string().min(5, 'Enter your location'),
  vehicle: z.string().min(2, 'Enter your vehicle details'),
  service: z.string().min(1, 'Select a service'),
  date: z.string().min(1, 'Pick a date'),
  time: z.string().min(1, 'Pick a time'),
  message: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

const services = [
  'Battery Replacement',
  'Brake Repair',
  'Engine Diagnostics',
  'Oil Change',
  'Electrical Fault',
  'Tyre Change',
  'Emergency Callout',
  'AC Service',
  'Other',
];

const times = ['8:00 AM', '9:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM'];

export default function BookingForm() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  async function onSubmit(data: FormData) {
    setLoading(true);
    // Simulate API call — connect to your backend here
    await new Promise((r) => setTimeout(r, 1500));
    console.log('Booking:', data);
    setLoading(false);
    setSubmitted(true);
  }

  return (
    <section id="booking" className="relative py-28 px-6">
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-orange-500/20 to-transparent" />

      {/* Glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-orange-500/5 blur-[100px] rounded-full" />
      </div>

      <div className="max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <span className="text-orange-500 text-sm font-semibold tracking-widest uppercase">Get Help Now</span>
          <h2 className="text-4xl lg:text-5xl font-black text-white mt-3 mb-4">
            Book a <span className="gradient-text">Mechanic</span>
          </h2>
          <p className="text-white/40">We'll confirm your booking within 15 minutes.</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="card-glass rounded-3xl p-8 lg:p-10"
        >
          {submitted ? (
            <div className="text-center py-12">
              <div className="w-20 h-20 rounded-full bg-orange-500/10 border border-orange-500/30 flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-10 h-10 text-orange-500" />
              </div>
              <h3 className="text-white text-2xl font-bold mb-2">Booking Received!</h3>
              <p className="text-white/40">We'll call you within 15 minutes to confirm your appointment.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              {/* Row 1 */}
              <div className="grid sm:grid-cols-2 gap-5">
                <Field label="Full Name" error={errors.name?.message}>
                  <input {...register('name')} placeholder="John Smith" className="form-input" />
                </Field>
                <Field label="Phone Number" error={errors.phone?.message}>
                  <input {...register('phone')} placeholder="+1 (555) 000-0000" className="form-input" />
                </Field>
              </div>

              {/* Row 2 */}
              <div className="grid sm:grid-cols-2 gap-5">
                <Field label="Email" error={errors.email?.message}>
                  <input {...register('email')} type="email" placeholder="john@email.com" className="form-input" />
                </Field>
                <Field label="Vehicle (Make, Model, Year)" error={errors.vehicle?.message}>
                  <input {...register('vehicle')} placeholder="Toyota Camry 2019" className="form-input" />
                </Field>
              </div>

              {/* Address */}
              <Field label="Your Location / Address" icon={<MapPin className="w-4 h-4 text-orange-500" />} error={errors.address?.message}>
                <input {...register('address')} placeholder="123 Main St, City" className="form-input" />
              </Field>

              {/* Service */}
              <Field label="Service Needed" icon={<Car className="w-4 h-4 text-orange-500" />} error={errors.service?.message}>
                <select {...register('service')} className="form-input">
                  <option value="">Select a service...</option>
                  {services.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </Field>

              {/* Date & Time */}
              <div className="grid sm:grid-cols-2 gap-5">
                <Field label="Preferred Date" icon={<Calendar className="w-4 h-4 text-orange-500" />} error={errors.date?.message}>
                  <input {...register('date')} type="date" min={new Date().toISOString().split('T')[0]} className="form-input" />
                </Field>
                <Field label="Preferred Time" error={errors.time?.message}>
                  <select {...register('time')} className="form-input">
                    <option value="">Select time...</option>
                    {times.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </Field>
              </div>

              {/* Message */}
              <Field label="Additional Details (optional)" icon={<MessageSquare className="w-4 h-4 text-orange-500" />}>
                <textarea
                  {...register('message')}
                  rows={3}
                  placeholder="Describe the problem in more detail..."
                  className="form-input resize-none"
                />
              </Field>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 rounded-2xl bg-orange-500 hover:bg-orange-400 disabled:opacity-70 text-white font-bold text-base transition-all duration-200 hover:shadow-lg hover:shadow-orange-500/30 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  'Confirm Booking'
                )}
              </button>

              <p className="text-center text-white/20 text-xs">
                By submitting, you agree to be contacted by phone or email. No spam, ever.
              </p>
            </form>
          )}
        </motion.div>
      </div>

      <style jsx>{`
        .form-input {
          width: 100%;
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 12px;
          padding: 12px 16px;
          color: white;
          font-size: 14px;
          outline: none;
          transition: border-color 0.2s;
        }
        .form-input:focus {
          border-color: rgba(249, 115, 22, 0.5);
          background: rgba(249, 115, 22, 0.04);
        }
        .form-input::placeholder {
          color: rgba(255,255,255,0.25);
        }
        .form-input option {
          background: #1a1a1a;
          color: white;
        }
      `}</style>
    </section>
  );
}

function Field({ label, error, icon, children }: { label: string; error?: string; icon?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm text-white/50 flex items-center gap-1.5">
        {icon}
        {label}
      </label>
      {children}
      {error && <span className="text-red-400 text-xs">{error}</span>}
    </div>
  );
}
