'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, Loader2, MessageSquare } from 'lucide-react';

const schema = z.object({
  name: z.string().min(2, 'Enter your name'),
  email: z.string().email('Enter a valid email'),
  phone: z.string().optional(),
  message: z.string().min(10, 'Tell us a bit more (at least 10 characters)').max(2000),
});

type FormData = z.infer<typeof schema>;

export default function EnquiryForm() {
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  async function onSubmit(data: FormData) {
    setLoading(true);
    setServerError('');
    try {
      const res = await fetch('/api/enquire', {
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

  if (done) {
    return (
      <div className="card rounded-2xl p-8 text-center">
        <div className="w-14 h-14 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-7 h-7 text-emerald-500" />
        </div>
        <h3 className="text-lg font-bold text-slate-800 mb-1.5">Enquiry Sent!</h3>
        <p className="text-slate-500 text-sm">We'll reply to your email as soon as possible — usually within a few hours.</p>
      </div>
    );
  }

  return (
    <div className="card rounded-2xl p-7">
      <div className="flex items-center gap-3 mb-5">
        <div className="w-10 h-10 rounded-xl bg-sky-50 flex items-center justify-center">
          <MessageSquare className="w-5 h-5 text-sky-500" />
        </div>
        <div>
          <h3 className="font-bold text-slate-800">Ask a Question</h3>
          <p className="text-xs text-slate-400">Quotes, advice, anything — no obligation.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
        <div className="grid sm:grid-cols-2 gap-3.5">
          <div>
            <input {...register('name')} placeholder="Your name" className="form-field" />
            {errors.name && <span className="text-red-500 text-xs mt-1 block">{errors.name.message}</span>}
          </div>
          <div>
            <input {...register('phone')} placeholder="Phone (optional)" className="form-field" />
          </div>
        </div>

        <div>
          <input {...register('email')} type="email" placeholder="Your email" className="form-field" />
          {errors.email && <span className="text-red-500 text-xs mt-1 block">{errors.email.message}</span>}
        </div>

        <div>
          <textarea
            {...register('message')}
            rows={4}
            placeholder="e.g. How much would it cost to replace the front brake pads on a 2018 Mazda 3?"
            className="form-field resize-none"
          />
          {errors.message && <span className="text-red-500 text-xs mt-1 block">{errors.message.message}</span>}
        </div>

        {serverError && (
          <p className="text-sm text-red-500 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
            {serverError}
          </p>
        )}

        <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 disabled:opacity-60">
          {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Sending...</> : 'Send Enquiry'}
        </button>
      </form>
    </div>
  );
}
