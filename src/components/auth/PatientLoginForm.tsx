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
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-start gap-2">
          <span className="font-bold">Error:</span> {error}
        </div>
      )}
      
      <div>
        <label htmlFor="patientId" className="block text-xs font-bold text-slate-700 mb-1.5">
          Patient ID / Registered Phone
        </label>
        <input 
          id="patientId"
          name="patientId"
          type="text" 
          value={patientIdVal}
          onChange={(e) => setPatientIdVal(e.target.value)}
          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white transition-all"
          placeholder="e.g. PAT-9281 or +919876543210"
          required
        />
      </div>

      <div>
        <div className="flex justify-between items-center mb-1.5">
          <label htmlFor="password" className="block text-xs font-bold text-slate-700">
            Password
          </label>
          <a href="/patient/forgot-id" className="text-xs text-slate-500 hover:text-slate-700 hover:underline">
            Forgot Patient ID?
          </a>
        </div>
        <div className="relative">
          <input 
            id="password"
            name="password"
            type={showPassword ? "text" : "password"} 
            value={passwordVal}
            onChange={(e) => setPasswordVal(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white pr-10 transition-all"
            placeholder="Enter your confidential password"
            required
          />
          <button
            type="button"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <button 
        type="submit" 
        disabled={isSubmitting || isAutoLoggingIn}
        className="w-full py-3 px-4 bg-teal-600 hover:bg-teal-700 active:scale-[0.99] text-white font-bold rounded-xl text-sm shadow-lg shadow-teal-600/30 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
      >
        {isSubmitting || isAutoLoggingIn ? (
          <>
            <Loader2 className="animate-spin w-4 h-4 mr-2" />
            {isAutoLoggingIn ? "Verifying your link..." : "Signing In..."}
          </>
        ) : (
          "Enter Secure Portal"
        )}
      </button>
    </form>
  );
}
