"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, CheckCircle2, ChevronRight, Copy, Check, Eye, EyeOff, UserPlus, ArrowLeft } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { patientRegisterSchema } from "@/lib/validations/patientAuth";
import Link from "next/link";

type RegisterValues = z.infer<typeof patientRegisterSchema>;

export function PatientRegisterForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [successId, setSuccessId] = useState("");
  const [copied, setCopied] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(patientRegisterSchema),
  });

  const onSubmit = async (data: RegisterValues) => {
    setError("");

    try {
      const response = await fetch("/api/patient/registration", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.error || "Registration failed. Please check your information.");
      } else {
        setSuccessId(result.patientId);
      }
    } catch {
      setError("An unexpected network error occurred. Please try again.");
    }
  };

  const handleCopy = () => {
    if (successId) {
      navigator.clipboard.writeText(successId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  if (successId) {
    return (
      <div className="text-center space-y-5 animate-in fade-in slide-in-from-bottom-3 duration-300">
        <div className="w-16 h-16 bg-teal-100 text-teal-600 rounded-full flex items-center justify-center mx-auto border border-teal-200">
          <CheckCircle2 className="w-9 h-9" />
        </div>
        <div>
          <h3 className="text-xl font-extrabold text-slate-900 tracking-tight">Registration Complete</h3>
          <p className="text-slate-500 text-xs mt-1">Your unique Patient ID has been successfully generated.</p>
        </div>
        
        <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 shadow-inner my-4">
          <p className="text-[11px] uppercase font-bold text-slate-400 tracking-wider mb-1.5">Your Patient ID</p>
          <p className="text-3xl font-extrabold text-teal-600 tracking-tight font-mono">{successId}</p>
          
          <button 
            type="button"
            onClick={handleCopy}
            className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-slate-600 hover:text-teal-600 bg-white border border-slate-200 shadow-sm transition-all active:scale-95"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-teal-600" />
                <span className="text-teal-600">Copied to clipboard</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Patient ID</span>
              </>
            )}
          </button>
        </div>

        <div className="bg-amber-50 rounded-xl border border-amber-200/80 p-3.5 text-xs text-amber-900 text-left leading-relaxed">
          <span className="font-bold">Important:</span> Please note down or copy your Patient ID safely. You will use it with your password to log in to your patient dashboard and view medical records.
        </div>

        <button 
          type="button"
          onClick={() => router.push('/login?tab=patient')}
          className="w-full py-3 px-4 bg-teal-600 hover:bg-teal-700 active:scale-[0.99] text-white font-bold rounded-xl text-sm shadow-lg shadow-teal-600/30 flex items-center justify-center gap-2 transition-all"
        >
          Proceed to Sign In <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5 text-left">
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-start gap-2">
          <span className="font-bold">Error:</span> {error}
        </div>
      )}
      
      <div>
        <label className="block text-xs font-bold text-slate-700 mb-1">
          Full Name <span className="text-rose-500">*</span>
        </label>
        <input 
          {...register("fullName")}
          type="text" 
          placeholder="e.g. John Doe"
          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white transition-all"
        />
        {errors.fullName && <p className="text-rose-600 text-[11px] mt-1 font-medium">{errors.fullName.message}</p>}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Phone Number
          </label>
          <input 
            {...register("phone")}
            type="tel" 
            placeholder="e.g. 9876543210"
            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white transition-all"
          />
          {errors.phone && <p className="text-rose-600 text-[11px] mt-1 font-medium">{errors.phone.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Email Address
          </label>
          <input 
            {...register("email")}
            type="email" 
            placeholder="e.g. patient@example.com"
            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white transition-all"
          />
          {errors.email && <p className="text-rose-600 text-[11px] mt-1 font-medium">{errors.email.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Password <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <input 
              {...register("password")}
              type={showPassword ? "text" : "password"} 
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white pr-9 transition-all"
            />
            <button
              type="button"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.password && <p className="text-rose-600 text-[11px] mt-1 font-medium">{errors.password.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Confirm Password <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <input 
              {...register("confirmPassword")}
              type={showConfirmPassword ? "text" : "password"} 
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white pr-9 transition-all"
            />
            <button
              type="button"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.confirmPassword && <p className="text-rose-600 text-[11px] mt-1 font-medium">{errors.confirmPassword.message}</p>}
        </div>
      </div>

      <button 
        type="submit" 
        disabled={isSubmitting}
        className="w-full py-3 px-4 bg-teal-600 hover:bg-teal-700 active:scale-[0.99] text-white font-bold rounded-xl text-sm shadow-lg shadow-teal-600/30 flex items-center justify-center gap-2 transition-all disabled:opacity-50 mt-2"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Generating Patient ID...
          </>
        ) : (
          <>
            <UserPlus className="w-4 h-4" />
            Create Patient Account
          </>
        )}
      </button>

      {/* Footer Navigation matching Login */}
      <div className="mt-5 pt-4 border-t border-slate-100 flex flex-col items-center gap-2 text-xs text-slate-500">
        <div className="flex items-center gap-1.5">
          <span>Already have an account?</span>
          <Link href="/login?tab=patient" className="text-teal-600 font-bold hover:underline">
            Sign In to Portal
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
    </form>
  );
}
