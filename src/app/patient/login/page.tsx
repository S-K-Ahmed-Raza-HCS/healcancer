import React from 'react';
import Link from 'next/link';
import { User, ArrowLeft } from 'lucide-react';
import { PatientLoginForm } from '@/components/auth/PatientLoginForm';

export default function PatientLoginPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 flex flex-col justify-center items-center p-4 selection:bg-teal-500 selection:text-white">
      {/* Top Brand Indicator */}
      <div className="text-center mb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-teal-500/10 border border-teal-500/30 text-teal-300 text-xs font-semibold tracking-wider uppercase mb-3">
          <User className="w-3.5 h-3.5" />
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
          <h2 className="text-lg font-bold text-slate-900">Patient Sign In</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Enter your Patient ID or registered phone to view care reports
          </p>
        </div>

        <PatientLoginForm />

        {/* Footer Navigation */}
        <div className="mt-6 pt-4 border-t border-slate-100 flex flex-col items-center gap-2 text-xs text-slate-500">
          <div className="flex items-center gap-3">
            <Link href="/patient/register" className="text-pink-600 font-bold hover:underline">
              Register as New Patient
            </Link>
            <span>•</span>
            <Link href="/patient/forgot-id" className="text-slate-600 hover:underline">
              Forgot Patient ID?
            </Link>
          </div>
          <a
            href="https://healcancersupport.com"
            className="inline-flex items-center gap-1.5 text-slate-400 hover:text-slate-600 transition-colors mt-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Public Website
          </a>
        </div>
      </div>
    </div>
  );
}
