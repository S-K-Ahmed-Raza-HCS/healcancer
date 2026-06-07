"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, CheckCircle2, ChevronRight, Copy, Eye, EyeOff } from "lucide-react";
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
        setError(result.error || "Registration failed");
      } else {
        setSuccessId(result.patientId);
      }
    } catch (err) {
      setError("An unexpected error occurred. Please try again.");
    }
  };

  if (successId) {
    return (
      <div className="text-center space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4 border border-green-200">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <h3 className="text-xl font-bold text-slate-900">Registration Successful!</h3>
        <p className="text-slate-500 text-sm">Your secure unique Patient ID has been generated.</p>
        
        <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 shadow-inner my-6 relative group">
           <p className="text-xs uppercase font-extrabold text-slate-400 tracking-wider mb-2">Your Patient ID</p>
           <p className="text-3xl font-black text-pink-600 tracking-tight">{successId}</p>
           
           <button 
             onClick={() => navigator.clipboard.writeText(successId)}
             className="mt-4 flex items-center justify-center gap-2 text-sm font-bold text-slate-600 hover:text-pink-600 mx-auto transition-colors"
           >
             <Copy className="w-4 h-4" /> Copy ID
           </button>
        </div>

        <div className="bg-amber-50 rounded border border-amber-200 p-4 text-xs font-medium text-amber-800 text-left">
           Please note down or copy your Patient ID safely. You will need it every time you log in to your dashboard or make purchases.
        </div>

        <button 
          onClick={() => router.push('/patient/login')}
          className="w-full bg-[#111827] text-white font-bold py-3.5 rounded-lg hover:bg-gray-800 transition-colors shadow-lg flex justify-center items-center gap-2 mt-4"
        >
          Go to Login <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-left">
      {error && (
        <div className="bg-red-50 text-red-600 p-3 rounded-md text-sm text-center border border-red-200">
          {error}
        </div>
      )}
      
      <div>
        <label className="block text-xs font-medium text-[#374151] mb-1">Full Name</label>
        <input 
          {...register("fullName")}
          type="text" 
          className="w-full px-3 py-2.5 text-sm rounded-lg border border-[#D1D5DB] focus:ring-1 focus:ring-pink-500 focus:border-pink-500 outline-none text-[#111827] placeholder-[#9CA3AF] transition-colors"
          placeholder="e.g. John Doe"
        />
        {errors.fullName && <p className="text-red-500 text-xs mt-1">{errors.fullName.message}</p>}
      </div>

      <div>
        <label className="block text-xs font-medium text-[#374151] mb-1">Email Address (Optional)</label>
        <input 
          {...register("email")}
          type="email" 
          className="w-full px-3 py-2.5 text-sm rounded-lg border border-[#D1D5DB] focus:ring-1 focus:ring-pink-500 focus:border-pink-500 outline-none text-[#111827] placeholder-[#9CA3AF] transition-colors"
          placeholder="e.g. name@example.com"
        />
        {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
      </div>

      <div>
        <label className="block text-xs font-medium text-[#374151] mb-1">Phone Number (Optional)</label>
        <input 
          {...register("phone")}
          type="tel" 
          className="w-full px-3 py-2.5 text-sm rounded-lg border border-[#D1D5DB] focus:ring-1 focus:ring-pink-500 focus:border-pink-500 outline-none text-[#111827] placeholder-[#9CA3AF] transition-colors"
          placeholder="e.g. 9876543210"
        />
        {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-[#374151] mb-1">Password</label>
          <div className="relative">
            <input 
              {...register("password")}
              type={showPassword ? "text" : "password"} 
              className="w-full pl-3 pr-10 py-2.5 text-sm rounded-lg border border-[#D1D5DB] focus:ring-1 focus:ring-pink-500 focus:border-pink-500 outline-none text-[#111827] placeholder-[#9CA3AF] transition-colors"
              placeholder="••••••••"
            />
            <button
              type="button"
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 hover:text-gray-700"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
        </div>

        <div>
           <label className="block text-xs font-medium text-[#374151] mb-1">Confirm</label>
           <div className="relative">
            <input 
              {...register("confirmPassword")}
              type={showConfirmPassword ? "text" : "password"} 
              className="w-full pl-3 pr-10 py-2.5 text-sm rounded-lg border border-[#D1D5DB] focus:ring-1 focus:ring-pink-500 focus:border-pink-500 outline-none text-[#111827] placeholder-[#9CA3AF] transition-colors"
              placeholder="••••••••"
            />
            <button
              type="button"
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 hover:text-gray-700"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{errors.confirmPassword.message}</p>}
        </div>
      </div>

      <button 
        type="submit" 
        disabled={isSubmitting}
        className="w-full bg-[#111827] text-white font-bold py-3.5 mt-2 rounded-lg hover:bg-gray-800 transition-colors shadow-lg disabled:opacity-70 flex justify-center items-center"
      >
        {isSubmitting ? <Loader2 className="animate-spin w-5 h-5" /> : "Create Account"}
      </button>

      <div className="text-center text-sm text-gray-600 mt-6 pt-4 border-t border-gray-100">
         <span className="mb-2 font-medium">Already have an account?</span>
         <Link href="/patient/login" className="text-slate-800 font-extrabold hover:text-pink-600 hover:underline px-6 py-2 rounded-lg bg-slate-50 border border-slate-200 mt-2 w-full transition-colors inline-block">
           Log In
         </Link>
      </div>
    </form>
  );
}
