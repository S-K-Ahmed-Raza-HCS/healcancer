'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { CheckCircle2, Loader2, AlertCircle, Stethoscope, AlertTriangle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import CommonFields, { PatientFormData } from './CommonFields';

const schema = z.object({
  patientName: z.string().min(1, "Name is required"),
  age: z.coerce.number().min(0, "Age must be positive"),
  gender: z.string().min(1, "Gender is required"),
  weight: z.number().optional(),
  knownDiseases: z.string().optional(),
  additionalNotes: z.string().optional(),
  isAlreadyDiagnosed: z.enum(["yes", "no"], {
    message: "Please select if you have been diagnosed",
  }),
  cancerStage: z.string().optional(),
}).refine((data) => {
  if (data.isAlreadyDiagnosed === "yes" && !data.cancerStage) {
    return false;
  }
  return true;
}, {
  message: "Cancer stage is required",
  path: ["cancerStage"],
});

type FormData = z.infer<typeof schema>;

export default function DiagnosedForm() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [generalError, setGeneralError] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema) as any,
    defaultValues: {
        isAlreadyDiagnosed: undefined, // ensure controlled state starts correctly if needed
    }
  });

  const isDiagnosed = watch("isAlreadyDiagnosed");

  const onSubmit = async (data: FormData) => {
    setSubmitting(true);
    setGeneralError('');

    try {
      const payload = {
        ...data,
        isAlreadyDiagnosed: data.isAlreadyDiagnosed === "yes",
      };

      const res = await fetch('/api/patient/already-diagnosed', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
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
       <div className="bg-purple-50 border border-purple-100 rounded-xl p-6 mb-8">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-purple-100 rounded-lg text-purple-600">
            <Stethoscope className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-purple-900">Already Diagnosed?</h3>
            <p className="text-purple-700 mt-1">
              If you have already been diagnosed, please provide the details so we can fast-track your treatment plan.
            </p>
          </div>
        </div>
      </div>

      <CommonFields register={register} errors={errors} disabled={submitting} />

      <div className="pt-6 border-t border-gray-100">
        <label className="block text-lg font-medium text-gray-900 mb-4">
          Diagnosis Status
        </label>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <label className={`
            relative flex items-center p-4 border rounded-xl cursor-pointer transition-all
            ${isDiagnosed === 'yes' ? 'border-purple-500 bg-purple-50 ring-1 ring-purple-500' : 'border-gray-200 hover:border-purple-200'}
          `}>
            <input
              type="radio"
              value="yes"
              {...register('isAlreadyDiagnosed')}
              className="w-4 h-4 text-purple-600 border-gray-300 focus:ring-purple-500"
            />
            <span className="ml-3 font-medium text-gray-900">Yes, I have been diagnosed</span>
          </label>

          <label className={`
            relative flex items-center p-4 border rounded-xl cursor-pointer transition-all
            ${isDiagnosed === 'no' ? 'border-purple-500 bg-purple-50 ring-1 ring-purple-500' : 'border-gray-200 hover:border-purple-200'}
          `}>
            <input
              type="radio"
              value="no"
              {...register('isAlreadyDiagnosed')}
              className="w-4 h-4 text-purple-600 border-gray-300 focus:ring-purple-500"
            />
            <span className="ml-3 font-medium text-gray-900">No, I am not sure</span>
          </label>
        </div>
        {errors.isAlreadyDiagnosed && (
            <p className="text-sm text-red-500 mb-4">{errors.isAlreadyDiagnosed.message}</p>
        )}

        {isDiagnosed === 'yes' && (
          <div className="animate-in fade-in slide-in-from-top-2 duration-300 bg-purple-50/50 p-6 rounded-xl border border-purple-100">
             <div className="flex items-center gap-2 mb-4 text-purple-800">
                <AlertTriangle className="w-5 h-5" />
                <h4 className="font-medium">Cancer Stage Information</h4>
             </div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Current Cancer Stage <span className="text-red-500">*</span>
            </label>
            <select
              {...register('cancerStage')}
              disabled={submitting}
              className={`w-full p-4 rounded-lg bg-white border ${
                errors.cancerStage ? 'border-red-500 focus:ring-red-200' : 'border-gray-200 focus:ring-purple-200'
              } focus:outline-none focus:ring-2 transition-shadow`}
            >
              <option value="">Select Stage</option>
              <option value="Stage 0">Stage 0 (Carcinoma in situ)</option>
              <option value="Stage 1">Stage 1 (Localized)</option>
              <option value="Stage 2">Stage 2 (Early Locally Advanced)</option>
              <option value="Stage 3">Stage 3 (Late Locally Advanced)</option>
              <option value="Stage 4">Stage 4 (Metastasized)</option>
            </select>
            {errors.cancerStage && (
              <p className="mt-1 text-sm text-red-500">{errors.cancerStage.message}</p>
            )}
            <p className="text-xs text-gray-500 mt-2">
                Please select the stage as mentioned in your latest medical report.
            </p>
          </div>
        )}
      </div>

      {generalError && (
        <div className="flex items-center gap-2 text-red-600 bg-red-50 p-4 rounded-lg border border-red-100">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <p className="text-sm">{generalError}</p>
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-4 px-6 rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {submitting ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>Submitting Details...</span>
          </>
        ) : (
          <span>Submit Diagnosis History</span>
        )}
      </button>
    </form>
  );
}
