'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Stethoscope, User, Globe, Lock, LogIn, Eye, EyeOff, Loader2, ArrowLeft } from 'lucide-react';

function PortalLoginContent() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get('tab') === 'patient' ? 'patient' : searchParams.get('tab') === 'regional' ? 'regional' : 'clinical';
  const [activeTab, setActiveTab] = useState<'clinical' | 'patient' | 'regional'>(initialTab);

  // Form states
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: identifier.trim(), password }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data?.error || 'Invalid credentials. Please verify your ID/email and password.');
        setLoading(false);
        return;
      }

      const data = await res.json();
      const role = data?.user?.role;
      const mustChangePassword = data?.user?.mustChangePassword;

      if (mustChangePassword) {
        window.location.href = '/auth/change-password';
        return;
      }

      // Navigate to destination dashboard based on role
      let target = '/dashboard';
      if (role === 'DOCTOR') target = '/doctor/dashboard';
      else if (role === 'FOREIGN_ADMIN') target = '/regional/dashboard';
      else if (role === 'NURSE') target = '/nurse/dashboard';
      else if (role === 'LAB_OWNER') target = '/lab/dashboard';
      else if (role === 'PATIENT') target = '/patient/dashboard';
      else if (role === 'ADMIN' || role === 'SUPERADMIN') target = '/dashboard';

      window.location.href = target;
    } catch {
      setError('Connection error. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 flex flex-col justify-center items-center p-4 selection:bg-teal-500 selection:text-white">
      {/* Top Brand Indicator */}
      <div className="text-center mb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-teal-500/10 border border-teal-500/30 text-teal-300 text-xs font-semibold tracking-wider uppercase mb-3">
          <Lock className="w-3.5 h-3.5" />
          Secure Healthcare Gateway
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
        {/* Role Selector Tabs */}
        <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-xl mb-6">
          <button
            type="button"
            onClick={() => { setActiveTab('clinical'); setError(null); }}
            className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'clinical'
                ? 'bg-white text-indigo-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Stethoscope className="w-3.5 h-3.5" />
            Doctor / Staff
          </button>
          <button
            type="button"
            onClick={() => { setActiveTab('patient'); setError(null); }}
            className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'patient'
                ? 'bg-white text-pink-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            Patient
          </button>
          <button
            type="button"
            onClick={() => { setActiveTab('regional'); setError(null); }}
            className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'regional'
                ? 'bg-white text-emerald-800 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            Regional Desk
          </button>
        </div>

        {/* Dynamic Context Header */}
        <div className="mb-5 text-center">
          <h2 className="text-lg font-bold text-slate-900">
            {activeTab === 'clinical' && 'Clinical & Staff Sign In'}
            {activeTab === 'patient' && 'Patient Journey Sign In'}
            {activeTab === 'regional' && 'Regional Desk Coordinator'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {activeTab === 'clinical' && 'Access doctor prescriptions, treatment plans, and admin triage.'}
            {activeTab === 'patient' && 'Enter your Patient ID or registered phone to view care reports.'}
            {activeTab === 'regional' && 'Access Nigeria & international oncology triage and referral queues.'}
          </p>
        </div>

        {/* Notice for New Patients on Patient Tab */}
        {activeTab === 'patient' && (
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
        )}

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-start gap-2">
            <span className="font-bold">Error:</span> {error}
          </div>
        )}

        {/* Unified Sign-In Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              {activeTab === 'patient' ? 'Patient ID / Registered Phone' : 'Email Address'}
            </label>
            <input
              type={activeTab === 'patient' ? 'text' : 'email'}
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder={
                activeTab === 'patient'
                  ? 'e.g. PAT-9281 or +919876543210'
                  : activeTab === 'regional'
                  ? 'coordinator@healcancersupport.com'
                  : 'doctor@healcancersupport.com'
              }
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your confidential password"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white pr-10 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 bg-teal-600 hover:bg-teal-700 active:scale-[0.99] text-white font-bold rounded-xl text-sm shadow-lg shadow-teal-600/30 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Authenticating...
              </>
            ) : (
              <>
                <LogIn className="w-4 h-4" />
                Enter Secure Portal
              </>
            )}
          </button>
        </form>

        {/* Footer Navigation */}
        <div className="mt-6 pt-4 border-t border-slate-100 flex flex-col items-center gap-2.5 text-xs text-slate-500">
          {activeTab === 'patient' && (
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
          )}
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

export default function PortalLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-900" />}>
      <PortalLoginContent />
    </Suspense>
  );
}
