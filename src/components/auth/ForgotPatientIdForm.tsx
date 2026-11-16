"use client";

import { useState } from "react";
import { Loader2, KeyRound, ArrowLeft } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { forgotPatientIdSchema } from "@/lib/validations/patientAuth";
import Link from "next/link";

type ForgotIdValues = z.infer<typeof forgotPatientIdSchema>;

export function ForgotPatientIdForm() {
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotIdValues>({
    resolver: zodResolver(forgotPatientIdSchema),
  });

  const onSubmit = async (data: ForgotIdValues) => {
    setError("");

    try {
      const response = await fetch("/api/patient/recover-id", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await response.json().catch(() => null);

      if (!response.ok) {
        setError(result?.error || "Recovery request failed. Please check your information and try again.");
      } else {
        setSuccessMessage(
          result?.message ||
            "If an account matching those details exists, recovery instructions have been processed."
        );
      }
    } catch {
      setError("Unable to connect to the recovery service. Please check your network connection and try again.");
    }
  };

  if (successMessage) {
    return (
      <div className="text-center space-y-5 animate-in fade-in slide-in-from-bottom-3 duration-300">
        <div className="w-16 h-16 bg-teal-100 text-teal-600 rounded-full flex items-center justify-center mx-auto border border-teal-200">
          <KeyRound className="w-8 h-8" />
        </div>
        <div>
          <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">Recovery Request Sent</h3>
          <p className="text-slate-500 text-xs mt-1">Check your registered email or phone for your ID.</p>
        </div>
        
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-slate-700 text-xs leading-relaxed text-left">
          {successMessage}
          <p className="text-slate-400 text-[11px] mt-2">
            For security reasons, Patient IDs are delivered securely to your verified contact details rather than displayed on screen.
          </p>
        </div>

        <Link 
          href="/login?tab=patient"
          className="w-full py-3 px-4 bg-teal-600 hover:bg-teal-700 active:scale-[0.99] text-white font-bold rounded-xl text-sm shadow-lg shadow-teal-600/30 flex items-center justify-center gap-2 transition-all"
        >
          Return to Portal Login
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-left">
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-start gap-2">
          <span className="font-bold">Error:</span> {error}
        </div>
      )}
      
      <div>
        <label className="block text-xs font-bold text-slate-700 mb-1.5">
          Email Address or Phone Number
        </label>
        <input 
          {...register("emailOrPhone")}
          type="text" 
          placeholder="e.g. name@example.com or 9876543210"
          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white transition-all"
        />
        {errors.emailOrPhone && <p className="text-rose-600 text-[11px] mt-1 font-medium">{errors.emailOrPhone.message}</p>}
      </div>

      <button 
        type="submit" 
        disabled={isSubmitting}
        className="w-full py-3 px-4 bg-teal-600 hover:bg-teal-700 active:scale-[0.99] text-white font-bold rounded-xl text-sm shadow-lg shadow-teal-600/30 flex items-center justify-center gap-2 transition-all disabled:opacity-50 mt-1"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Sending Instructions...
          </>
        ) : (
          "Recover Patient ID"
        )}
      </button>

      {/* Footer Navigation matching Login */}
      <div className="mt-5 pt-4 border-t border-slate-100 flex flex-col items-center gap-2 text-xs text-slate-500">
        <div className="flex items-center gap-1.5">
          <span>Remember your ID?</span>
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
