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

        {/* Notice for New Patients */}
        <div className="mb-4 p-3 bg-teal-50 border border-teal-200/80 rounded-xl flex items-center justify-between gap-3 text-xs">
          <div>
            <p className="font-bold text-teal-900">New Patient?</p>
            <p className="text-teal-700 text-[11px]">Register once to get your Patient ID</p>
          </div>
          <Link
            href="/patient/register"
            className="px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-lg text-xs shadow-sm transition-all whitespace-nowrap active:scale-95"
          >
            Register Here
          </Link>
        </div>

        <PatientLoginForm />

        {/* Footer Navigation */}
        <div className="mt-6 pt-4 border-t border-slate-100 flex flex-col items-center gap-2.5 text-xs text-slate-500">
          <div className="flex flex-col items-center gap-1.5 w-full">
            <div className="text-slate-600">
              Don&apos;t have a Patient ID?{' '}
              <Link href="/patient/register" className="text-teal-600 font-bold hover:underline">
                Register as New Patient
              </Link>
            </div>
            <Link href="/patient/forgot-id" className="text-slate-500 hover:text-slate-700 hover:underline text-[11px]">
              Forgot Patient ID?
            </Link>
          </div>
          <a
            href="https://healcancersupport.com"
            className="inline-flex items-center gap-1.5 text-slate-400 hover:text-slate-600 transition-colors mt-0.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Public Website
          </a>
        </div>
      </div>
    </div>
  );
}
