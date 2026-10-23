"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { Loader2, Eye, EyeOff } from "lucide-react";

export function PatientLoginForm() {
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get("redirect_url") || "/patient/reports";
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAutoLoggingIn, setIsAutoLoggingIn] = useState(false);
  const [patientIdVal, setPatientIdVal] = useState("");
  const [passwordVal, setPasswordVal] = useState("");

  useEffect(() => {
    const loginId = searchParams.get("phone") || searchParams.get("patientId") || searchParams.get("email");
    const otp = searchParams.get("otp");

    if (loginId && otp) {
      const autoLogin = async () => {
        setError("");
        setIsAutoLoggingIn(true);
        setPatientIdVal(loginId);
        setPasswordVal(otp);

        try {
          const res = await fetch("/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ identifier: loginId, password: otp }),
          });

          if (res.ok) {
            window.location.href = redirectUrl;
            return;
          }

          setError("Failed to automatically sign in. The link may have expired or is invalid.");
          setIsAutoLoggingIn(false);
        } catch {
          setError("Failed to automatically sign in. The link may have expired or is invalid.");
          setIsAutoLoggingIn(false);
        }
      };
      autoLogin();
    }
  }, [searchParams, redirectUrl]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    const formData = new FormData(e.currentTarget);
    const pid = ((formData.get("patientId") as string) || patientIdVal).trim();
    const pwd = (formData.get("password") as string) || passwordVal;

    if (!pid) {
      setError("Patient ID is required");
      return;
    }
    if (!pwd) {
      setError("Password is required");
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: pid, password: pwd }),
      });

      if (!res.ok) {
        setError("Invalid Patient ID or password");
        setIsSubmitting(false);
        return;
      }

      window.location.href = redirectUrl;
    } catch {
      setError("An unexpected error occurred. Please try again.");
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 text-left">
      {error && (
        <div className="bg-red-50 text-red-600 p-3 rounded-md text-sm text-center border border-red-200">
          {error}
        </div>
      )}
      
      <div>
        <label htmlFor="patientId" className="block text-xs font-medium text-[#374151] mb-1">Patient ID</label>
        <input 
          id="patientId"
          name="patientId"
          type="text" 
          value={patientIdVal}
          onChange={(e) => setPatientIdVal(e.target.value)}
          className="w-full px-3 py-2 text-sm rounded-lg border border-[#D1D5DB] focus:ring-1 focus:ring-[#2563EB] focus:border-[#2563EB] outline-none text-[#111827] placeholder-[#6B7280] transition-colors"
          placeholder="HCS-12345678"
          required
        />
      </div>

      <div>
        <div className="flex justify-between items-center mb-1">
          <label htmlFor="password" className="block text-xs font-medium text-[#374151]">Password</label>
          <a href="/patient/forgot-id" className="text-[11px] font-bold text-pink-600 hover:text-pink-700 hover:underline">
            Forgot your Patient ID?
          </a>
        </div>
        <div className="relative">
          <input 
            id="password"
            name="password"
            type={showPassword ? "text" : "password"} 
            value={passwordVal}
            onChange={(e) => setPasswordVal(e.target.value)}
            className="w-full pl-3 pr-10 py-2 text-sm rounded-lg border border-[#D1D5DB] focus:ring-1 focus:ring-[#2563EB] focus:border-[#2563EB] outline-none text-[#111827] placeholder-[#6B7280] transition-colors"
            placeholder="••••••••"
            required
          />
          <button
            type="button"
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 hover:text-gray-700"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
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
