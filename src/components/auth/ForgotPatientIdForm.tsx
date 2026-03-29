"use client";

import { useState } from "react";
import { Loader2, KeyRound } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { forgotPatientIdSchema } from "@/lib/validations/patientAuth";
import Link from "next/link";

type ForgotIdValues = z.infer<typeof forgotPatientIdSchema>;

export function ForgotPatientIdForm() {
  const [error, setError] = useState("");
  const [successData, setSuccessData] = useState<{ maskedId: string; fullId: string } | null>(null);
  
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

      const result = await response.json();

      if (!response.ok) {
        setError(result.error || "Recovery failed");
      } else {
        setSuccessData(result);
      }
    } catch (err) {
      setError("An unexpected error occurred. Please try again.");
    }
  };

  if (successData) {
    return (
      <div className="text-center space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="w-16 h-16 bg-pink-100 text-pink-600 rounded-full flex items-center justify-center mx-auto mb-2 border border-pink-200">
          <KeyRound className="w-8 h-8" />
        </div>
        <h3 className="text-lg font-black text-slate-900 leading-snug">Patient ID Recovered!</h3>
        <p className="text-slate-600 text-sm px-4">
          An email or SMS containing your full ID has officially been sent out. (Simulation text)
        </p>
        
        <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 shadow-inner my-6 relative flex flex-col items-center">
           <p className="text-[10px] uppercase font-extrabold text-slate-400 tracking-widest mb-2">Masked ID</p>
           <p className="text-2xl font-black text-slate-700 tracking-tight mb-4">{successData.maskedId}</p>
           
           <div className="border border-green-200 bg-green-50 rounded-lg p-3 inline-block">
             <p className="text-xs uppercase font-extrabold text-green-600 tracking-widest mb-1 text-center">Your Full ID</p>
             <p className="text-lg font-black text-green-700 tracking-tight">{successData.fullId}</p>
           </div>
        </div>

        <Link 
          href="/patient/login"
          className="w-full bg-[#111827] text-white font-bold py-3.5 rounded-lg hover:bg-gray-800 transition-colors shadow-lg flex justify-center items-center mt-4"
        >
          Return to Login
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 text-left">
      {error && (
        <div className="bg-red-50 text-red-600 p-3 rounded-md text-sm text-center border border-red-200">
          {error}
        </div>
      )}
      
      <div>
        <label className="block text-xs font-medium text-[#374151] mb-1">Email or Phone Number</label>
        <input 
          {...register("emailOrPhone")}
          type="text" 
          className="w-full px-3 py-3 text-sm rounded-lg border border-[#D1D5DB] focus:ring-1 focus:ring-pink-500 focus:border-pink-500 outline-none text-[#111827] placeholder-[#9CA3AF] transition-colors shadow-sm"
          placeholder="e.g. name@example.com or 9876543210"
        />
        {errors.emailOrPhone && <p className="text-red-500 text-xs mt-1">{errors.emailOrPhone.message}</p>}
      </div>

      <button 
        type="submit" 
        disabled={isSubmitting}
        className="w-full bg-pink-600 text-white font-bold py-3.5 mt-2 rounded-lg hover:bg-pink-700 transition-colors shadow-lg shadow-pink-200 disabled:opacity-70 flex justify-center items-center active:scale-[0.98]"
      >
        {isSubmitting ? <Loader2 className="animate-spin w-5 h-5" /> : "Recover Patient ID"}
      </button>

      <div className="text-center pt-2">
         <Link href="/patient/login" className="text-sm font-bold text-slate-500 hover:text-slate-800 transition-colors">
           Cancel and return to login
         </Link>
      </div>
    </form>
  );
}
