import React from 'react';
import { UserPlus } from 'lucide-react';
import { PatientRegisterForm } from '@/components/auth/PatientRegisterForm';

export default function PatientRegisterPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 flex flex-col justify-center items-center p-4 selection:bg-teal-500 selection:text-white">
      {/* Top Brand Indicator */}
      <div className="text-center mb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-teal-500/10 border border-teal-500/30 text-teal-300 text-xs font-semibold tracking-wider uppercase mb-3">
          <UserPlus className="w-3.5 h-3.5" />
          Patient Care Gateway
        </div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">
          Heal-Cancer <span className="text-teal-400">Portal</span>
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Confidential access for clinicians, patient care, and regional desks
        </p>
      </div>

      {/* Main Card */}
      <div className="w-full max-w-md bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/20 p-6 md:p-8">
        <div className="mb-5 text-center">
          <h2 className="text-lg font-bold text-slate-900">Patient Account Registration</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Fill in your details below to generate your unique Patient ID
          </p>
        </div>

        <PatientRegisterForm />
      </div>
    </div>
  );
}
