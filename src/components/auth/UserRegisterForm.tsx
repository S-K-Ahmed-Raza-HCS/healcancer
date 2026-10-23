"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, Eye, EyeOff } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import Link from "next/link";

const registerSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Valid email is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

type RegisterValues = z.infer<typeof registerSchema>;

export function UserRegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get("redirect_url") || "/";
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterValues) => {
    setError("");

    try {
      const response = await fetch("/api/user/registration", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.error || "Registration failed");
        return;
      }

      // Auto sign-in via established Go auth endpoint
      const loginRes = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: data.email, password: data.password }),
      });

      if (loginRes.ok) {
        const loginData = await loginRes.json();
        if (loginData?.user?.mustChangePassword) {
          window.location.href = "/auth/change-password";
          return;
        }
        window.location.href = redirectUrl;
      } else {
        // Fallback: registration succeeded, navigate user to sign-in page
        router.push("/sign-in?registered=true");
      }
    } catch (err) {
      setError("An unexpected error occurred. Please try again.");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-left">
      {error && (
        <div className="bg-red-50 text-red-600 p-3 rounded-md text-sm text-center border border-red-200">
          {error}
        </div>
      )}
      
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-[#374151] mb-1">First Name</label>
          <input 
            {...register("firstName")}
            type="text" 
            className="w-full px-3 py-2 text-sm rounded-lg border border-[#D1D5DB] focus:ring-1 focus:ring-blue-600 focus:border-blue-600 outline-none text-[#111827] placeholder-[#9CA3AF] transition-colors"
            placeholder="John"
          />
          {errors.firstName && <p className="text-red-500 text-xs mt-1">{errors.firstName.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-medium text-[#374151] mb-1">Last Name</label>
          <input 
            {...register("lastName")}
            type="text" 
            className="w-full px-3 py-2 text-sm rounded-lg border border-[#D1D5DB] focus:ring-1 focus:ring-blue-600 focus:border-blue-600 outline-none text-[#111827] placeholder-[#9CA3AF] transition-colors"
            placeholder="Doe"
          />
          {errors.lastName && <p className="text-red-500 text-xs mt-1">{errors.lastName.message}</p>}
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-[#374151] mb-1">Email Address</label>
        <input 
          {...register("email")}
          type="email" 
          className="w-full px-3 py-2 text-sm rounded-lg border border-[#D1D5DB] focus:ring-1 focus:ring-blue-600 focus:border-blue-600 outline-none text-[#111827] placeholder-[#9CA3AF] transition-colors"
          placeholder="name@example.com"
        />
        {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
      </div>

      <div>
        <label className="block text-xs font-medium text-[#374151] mb-1">Password</label>
        <div className="relative">
          <input 
            {...register("password")}
            type={showPassword ? "text" : "password"} 
            className="w-full pl-3 pr-10 py-2 text-sm rounded-lg border border-[#D1D5DB] focus:ring-1 focus:ring-blue-600 focus:border-blue-600 outline-none text-[#111827] placeholder-[#9CA3AF] transition-colors"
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
         <label className="block text-xs font-medium text-[#374151] mb-1">Confirm Password</label>
         <input 
           {...register("confirmPassword")}
           type={showPassword ? "text" : "password"} 
           className="w-full px-3 py-2 text-sm rounded-lg border border-[#D1D5DB] focus:ring-1 focus:ring-blue-600 focus:border-blue-600 outline-none text-[#111827] placeholder-[#9CA3AF] transition-colors"
           placeholder="••••••••"
         />
        {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{errors.confirmPassword.message}</p>}
      </div>

      <button 
        type="submit" 
        disabled={isSubmitting}
        className="w-full bg-[#111827] text-white font-bold py-3 mt-2 rounded-lg hover:bg-gray-800 transition-colors shadow-lg disabled:opacity-70 flex justify-center items-center"
      >
        {isSubmitting ? <Loader2 className="animate-spin w-5 h-5" /> : "Create User Account"}
      </button>

      <div className="text-center text-sm text-gray-600 mt-6 pt-4 border-t border-gray-100">
         <span className="mb-2 font-medium">Already have an account?</span>
         <Link href="/sign-in" className="text-slate-800 font-extrabold hover:text-blue-600 hover:underline px-6 py-2 rounded-lg bg-slate-50 border border-slate-200 mt-2 w-full transition-colors inline-block">
           Log In
         </Link>
      </div>
    </form>
  );
}
