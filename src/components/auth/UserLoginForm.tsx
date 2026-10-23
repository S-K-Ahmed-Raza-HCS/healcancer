"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, Eye, EyeOff } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import Link from "next/link";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

type LoginValues = z.infer<typeof loginSchema>;

export function UserLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get("redirect_url") || "/";
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginValues) => {
    setError("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: data.email, password: data.password }),
      });

      if (!res.ok) {
        let msg = "Invalid email or password";
        try {
          const errData = await res.json();
          if (errData?.error) msg = errData.error;
        } catch {}
        setError(msg);
        return;
      }

      const resData = await res.json();
      const role = resData?.user?.role;
      const mustChangePassword = resData?.user?.mustChangePassword;

      if (mustChangePassword) {
        window.location.href = "/auth/change-password";
        return;
      }

      if (redirectUrl && redirectUrl !== "/") {
        window.location.href = redirectUrl;
        return;
      }

      let target = "/";
      if (role === "ADMIN" || role === "SUPERADMIN") {
        target = "/dashboard";
      } else if (role === "DOCTOR") {
        target = "/doctor/dashboard";
      } else if (role === "NURSE") {
        target = "/nurse/dashboard";
      } else if (role === "LAB_OWNER") {
        target = "/lab/dashboard";
      } else if (role === "PATIENT") {
        target = "/patient/reports";
      }

      window.location.href = target;
    } catch {
      setError("An unexpected error occurred. Please try again.");
    }
  };

  return (
    <form onSubmit={(e) => { e.preventDefault(); handleSubmit(onSubmit)(e); }} className="space-y-4 text-left">
      {error && (
        <div className="bg-red-50 text-red-600 p-3 rounded-md text-sm text-center border border-red-200">
          {error}
        </div>
      )}
      
      <div>
        <label className="block text-xs font-medium text-[#374151] mb-1">Email Address</label>
        <input 
          {...register("email")}
          type="email" 
          className="w-full px-3 py-2 text-sm rounded-lg border border-[#D1D5DB] focus:ring-1 focus:ring-blue-600 focus:border-blue-600 outline-none text-[#111827] placeholder-[#6B7280] transition-colors"
          placeholder="name@example.com"
        />
        {errors.email && (
          <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>
        )}
      </div>

      <div>
        <div className="flex justify-between items-center mb-1">
          <label className="block text-xs font-medium text-[#374151]">Password</label>
        </div>
        <div className="relative">
          <input 
            {...register("password")}
            type={showPassword ? "text" : "password"} 
            className="w-full pl-3 pr-10 py-2 text-sm rounded-lg border border-[#D1D5DB] focus:ring-1 focus:ring-blue-600 focus:border-blue-600 outline-none text-[#111827] placeholder-[#6B7280] transition-colors"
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
        disabled={isSubmitting}
        className="w-full bg-[#111827] text-white font-bold py-3 rounded-lg hover:bg-gray-800 transition-colors shadow-lg disabled:opacity-70 flex justify-center items-center"
      >
        {isSubmitting ? <Loader2 className="animate-spin w-5 h-5" /> : "Sign In as User"}
      </button>

      <div className="text-center text-sm text-gray-600 mt-6 pt-4 border-t border-gray-100">
         <span className="mb-2 font-medium">Don't have an account?</span>
         <Link href="/sign-up" className="text-blue-600 font-extrabold hover:text-blue-700 hover:underline px-6 py-2 rounded-lg bg-blue-50 border border-blue-100 mt-2 w-full transition-colors inline-block">
           Create User Account
         </Link>
      </div>
    </form>
  );
}
