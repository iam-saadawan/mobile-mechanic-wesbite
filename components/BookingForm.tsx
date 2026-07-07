'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, Loader2, Calendar, MapPin, Car, Phone } from 'lucide-react';
import { TIME_SLOTS } from '@/lib/slots';

const schema = z.object({
  name:    z.string().min(2, 'Enter your full name'),
  phone:   z.string()
    .min(8, 'Enter a valid phone number')
    .regex(/^\+?[\d\s()-]{8,16}$/, 'Enter a valid phone number — we call to confirm before heading out'),
  email:   z.string().email('Enter a valid email'),
  address: z.string().min(5, 'Enter your location'),
  vehicle: z.string().min(2, 'e.g. Toyota Camry 2020'),
  service: z.string().min(1, 'Select a service'),
  serviceOther: z.string().max(200).optional(),
  date:    z.string().min(1, 'Pick a preferred date'),
  time:    z.string().min(1, 'Pick a preferred time'),
  notes:   z.string().optional(),
}).superRefine((data, ctx) => {
  if (data.service === 'Other' && (!data.serviceOther || data.serviceOther.trim().length < 5)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['serviceOther'],
      message: 'Briefly describe what you need (at least 5 characters)',
    });
  }
});

type FormData = z.infer<typeof schema>;

const services = [
  'Brake Repair', 'Battery Replacement', 'Engine Diagnostics',
  'Oil & Filter Change', 'Electrical Fault', 'Tyre Change',
  'Emergency Callout', 'AC Service', 'Other',
];

export default function BookingForm() {
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const [unavailable, setUnavailable] = useState<string[]>([]);
  const [checkingSlots, setCheckingSlots] = useState(false);

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const selectedDate = watch('date');
  const selectedTime = watch('time');
  const selectedService = watch('service');

  // When a date is picked, fetch which slots are already taken
  useEffect(() => {
    if (!selectedDate) { setUnavailable([]); return; }
    let cancelled = false;
    setCheckingSlots(true);
    fetch(`/api/availability?date=${selectedDate}`)
      .then((r) => r.json())
      .then((json) => {
        if (cancelled) return;
        const taken: string[] = json.unavailable || [];
        setUnavailable(taken);
        // Clear the time if the chosen slot just became unavailable
        if (selectedTime && taken.includes(selectedTime)) setValue('time', '');
      })
      .catch(() => { if (!cancelled) setUnavailable([]); })
      .finally(() => { if (!cancelled) setCheckingSlots(false); });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDate]);

  async function onSubmit(data: FormData) {
    setLoading(true);
    setServerError('');
    try {
      const res = await fetch('/api/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Something went wrong.');
      setDone(true);
    } catch (err: unknown) {
      setServerError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section id="booking" className="py-24 px-6 section-alt">
      <div className="max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-10"
        >
          <div className="section-label justify-center">Get Help Now</div>
          <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight">
            Book a Mechanic
          </h2>
          <p className="text-slate-500 mt-3">
            We confirm within 15 minutes. No payment until the job is done.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.08 }}
          className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8"
        >
          {done ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-5">
                <CheckCircle2 className="w-8 h-8 text-emerald-500" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">Booking Received!</h3>
              <p className="text-slate-500">We'll call you back within 15 minutes to confirm.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Full Name" error={errors.name?.message}>
                  <input {...register('name')} placeholder="John Smith" className="form-field" />
                </Field>
                <Field label="Phone Number" icon={<Phone className="w-4 h-4 text-slate-400" />} error={errors.phone?.message}>
                  <input {...register('phone')} placeholder="+1 (555) 000-0000" className="form-field" />
                </Field>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Email Address" error={errors.email?.message}>
                  <input {...register('email')} type="email" placeholder="you@email.com" className="form-field" />
                </Field>
                <Field label="Vehicle" icon={<Car className="w-4 h-4 text-slate-400" />} error={errors.vehicle?.message}>
                  <input {...register('vehicle')} placeholder="Toyota Camry 2020" className="form-field" />
                </Field>
              </div>

              <Field label="Your Location" icon={<MapPin className="w-4 h-4 text-slate-400" />} error={errors.address?.message}>
                <input {...register('address')} placeholder="123 Main St, City" className="form-field" />
              </Field>

              <Field label="Service Needed" error={errors.service?.message}>
                <select {...register('service')} className="form-field">
                  <option value="">Select a service...</option>
                  {services.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </Field>

              {selectedService === 'Other' && (
                <Field label="What do you need help with?" error={errors.serviceOther?.message}>
                  <textarea
                    {...register('serviceOther')}
                    rows={3}
                    placeholder="e.g. Strange knocking noise from the front left wheel when turning..."
                    className="form-field resize-none"
                  />
                </Field>
              )}

              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Preferred Date" icon={<Calendar className="w-4 h-4 text-slate-400" />} error={errors.date?.message}>
                  <input {...register('date')} type="date" min={new Date().toISOString().split('T')[0]} className="form-field" />
                </Field>
                <Field label="Preferred Time" error={errors.time?.message}>
                  <select {...register('time')} className="form-field" disabled={checkingSlots}>
                    <option value="">
                      {checkingSlots ? 'Checking availability...' : 'Select time...'}
                    </option>
                    {TIME_SLOTS.map((t) => {
                      const taken = unavailable.includes(t);
                      return (
                        <option key={t} value={t} disabled={taken}>
                          {t}{taken ? ' — unavailable' : ''}
                        </option>
                      );
                    })}
                  </select>
                </Field>
              </div>

              <Field label="Additional Notes (optional)">
                <textarea
                  {...register('notes')}
                  rows={3}
                  placeholder="Describe the problem or any details that might help..."
                  className="form-field resize-none"
                />
              </Field>

              {serverError && (
                <p className="text-sm text-red-500 bg-red-50 border border-red-100 rounded-lg px-4 py-3">
                  {serverError}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full justify-center py-3.5 mt-2 disabled:opacity-60"
              >
                {loading ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Submitting...</>
                ) : (
                  'Confirm Booking'
                )}
              </button>

              <p className="text-center text-slate-400 text-xs pt-1">
                No payment required. We'll call to confirm before any work begins.
              </p>
            </form>
          )}
        </motion.div>
      </div>
    </section>
  );
}

function Field({
  label, error, icon, children,
}: {
  label: string; error?: string; icon?: React.ReactNode; children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-slate-700 flex items-center gap-1.5">
        {icon}{label}
      </label>
      {children}
      {error && <span className="text-red-500 text-xs">{error}</span>}
    </div>
  );
}
