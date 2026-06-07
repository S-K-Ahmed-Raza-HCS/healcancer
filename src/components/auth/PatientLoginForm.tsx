"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { Loader2, Eye, EyeOff } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

const loginSchema = z.object({
  patientId: z.string().min(1, "Patient ID is required"),
  password: z.string().min(1, "Password is required"),
});

type LoginValues = z.infer<typeof loginSchema>;

export function PatientLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get("redirect_url") || "/patient/reports";
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isAutoLoggingIn, setIsAutoLoggingIn] = useState(false);
  
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
  });

  useEffect(() => {
    const loginId = searchParams.get("phone") || searchParams.get("patientId") || searchParams.get("email");
    const otp = searchParams.get("otp");

    if (loginId && otp) {
      const autoLogin = async () => {
        setError("");
        setIsAutoLoggingIn(true);
        // Pre-fill the form fields for better visual feedback
        setValue("patientId", loginId);
        setValue("password", otp);

        const result = await signIn("credentials", {
          patientId: loginId,
          password: otp,
          redirect: false,
        });

        if (result?.error) {
          setError("Failed to automatically sign in. The link may have expired or is invalid.");
          setIsAutoLoggingIn(false);
        } else {
          window.location.href = redirectUrl;
        }
      };
      autoLogin();
    }
  }, [searchParams, redirectUrl, setValue]);

  const onSubmit = async (data: LoginValues) => {
    setError("");

    const result = await signIn("credentials", {
      patientId: data.patientId,
      password: data.password,
      redirect: false,
    });

    if (result?.error) {
      setError("Invalid Patient ID or password");
    } else {
      window.location.href = redirectUrl;
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-left">
      {error && (
        <div className="bg-red-50 text-red-600 p-3 rounded-md text-sm text-center border border-red-200">
          {error}
        </div>
      )}
      
      <div>
        <label className="block text-xs font-medium text-[#374151] mb-1">Patient ID</label>
        <input 
          {...register("patientId")}
          type="text" 
          className="w-full px-3 py-2 text-sm rounded-lg border border-[#D1D5DB] focus:ring-1 focus:ring-[#2563EB] focus:border-[#2563EB] outline-none text-[#111827] placeholder-[#6B7280] transition-colors"
          placeholder="HCS-12345678"
        />
        {errors.patientId && (
          <p className="text-red-500 text-xs mt-1">{errors.patientId.message}</p>
        )}
      </div>

      <div>
        <div className="flex justify-between items-center mb-1">
          <label className="block text-xs font-medium text-[#374151]">Password</label>
          <a href="/patient/forgot-id" className="text-[11px] font-bold text-pink-600 hover:text-pink-700 hover:underline">
            Forgot your Patient ID?
          </a>
        </div>
        <div className="relative">
          <input 
            {...register("password")}
            type={showPassword ? "text" : "password"} 
            className="w-full pl-3 pr-10 py-2 text-sm rounded-lg border border-[#D1D5DB] focus:ring-1 focus:ring-[#2563EB] focus:border-[#2563EB] outline-none text-[#111827] placeholder-[#6B7280] transition-colors"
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
        {errors.password && (
          <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>
        )}
      </div>

      <button 
        type="submit" 
        disabled={isSubmitting || isAutoLoggingIn}
        className="w-full bg-[#111827] text-white font-bold py-3 rounded-lg hover:bg-gray-800 transition-colors shadow-lg disabled:opacity-70 flex justify-center items-center"
      >
        {isSubmitting || isAutoLoggingIn ? (
          <>
            <Loader2 className="animate-spin w-5 h-5 mr-2" />
            {isAutoLoggingIn ? "Verifying your link..." : "Signing In..."}
          </>
        ) : (
          "Sign In"
        )}
      </button>
    </form>
  );
}
