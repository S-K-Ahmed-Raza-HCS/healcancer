'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Phone, Loader2, AlertCircle, ArrowRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import CommonFields, { PatientFormData } from './CommonFields';

const schema = z.object({
  patientName: z.string().min(1, "Name is required"),
  age: z.coerce.number().min(0, "Age must be positive"),
  gender: z.string().min(1, "Gender is required"),
  weight: z.number().optional(),
  knownDiseases: z.string().optional(),
  additionalNotes: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function ContactForm() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [generalError, setGeneralError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema) as any,
  });

  const onSubmit = async (data: FormData) => {
    setSubmitting(true);
    setGeneralError('');

    try {
      const res = await fetch('/api/patient/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Submission failed');
      }

      router.push('/analyzed');

    } catch (err: any) {
      setGeneralError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-green-50 border border-green-100 rounded-xl p-6 mb-8">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-green-100 rounded-lg text-green-600">
            <Phone className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-green-900">Contact Our Team</h3>
            <p className="text-green-700 mt-1">
              Not sure about your diagnosis? Fill in your details below and our medical team will reach out to schedule a consultation.
            </p>
          </div>
        </div>
      </div>

      <CommonFields register={register} errors={errors} disabled={submitting} />

      {generalError && (
        <div className="flex items-center gap-2 text-red-600 bg-red-50 p-4 rounded-lg border border-red-100">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <p className="text-sm">{generalError}</p>
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-4 px-6 rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {submitting ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>Requesting Consultation...</span>
          </>
        ) : (
          <>
            <span>Request Consultation</span>
            <ArrowRight className="w-5 h-5" />
          </>
        )}
      </button>
    </form>
  );
}
