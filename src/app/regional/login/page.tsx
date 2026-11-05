"use client";

import React, { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ShieldCheck, 
  Lock, 
  Mail, 
  Eye, 
  EyeOff, 
  Loader2, 
  AlertCircle, 
  ArrowRight,
  Globe2,
  CheckCircle2
} from "lucide-react";
import { NigeriaFlag, IndiaFlag } from "@/components/ui/CountryFlags";

function RegionalLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlError = searchParams.get("error");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(
    urlError === "forbidden"
      ? "Access restricted. This portal requires Regional Coordinator (FOREIGN_ADMIN) or Administrator credentials."
      : null
  );
  const [selectedDesk, setSelectedDesk] = useState<"nigeria" | "india">("nigeria");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: email.trim(),
          password: password,
        }),
      });

      if (!res.ok) {
        if (res.status === 401) {
          setErrorMsg("Invalid coordinator email or password.");
        } else {
          setErrorMsg("Authentication failed. Please verify your connection.");
        }
        setLoading(false);
        return;
      }

      const data = await res.json();
      const role = data?.user?.role;
      const mustChangePassword = Boolean(data?.user?.mustChangePassword);

      if (mustChangePassword) {
        window.location.href = "/auth/change-password";
        return;
      }

      // Enforce RBAC on the client as well
      const allowedRoles = ["FOREIGN_ADMIN", "ADMIN", "SUPERADMIN"];
      if (!role || !allowedRoles.includes(role)) {
        // Not authorized for regional dashboard - sign out to clear session cookie
        await fetch("/api/auth/logout", { method: "POST" });
        setErrorMsg(
          `Access restricted: Account role "${role || "USER"}" is not authorized for the Regional Coordinator Dashboard.`
        );
        setLoading(false);
        return;
      }

      // Success -> navigate to regional dashboard
      window.location.href = "/regional/dashboard";
    } catch (err) {
      console.error("Login request failed:", err);
      setErrorMsg("An unexpected network error occurred. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-[440px] px-4">
      {/* Brand Header */}
      <motion.div 
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="text-center mb-8"
      >
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-[22px] bg-gradient-to-tr from-[#1E2338] via-[#2A304C] to-[#343B5E] shadow-2xl border border-white/10 mb-4 p-0.5">
          <div className="w-full h-full rounded-[20px] bg-[#121526] flex items-center justify-center">
            <Globe2 className="w-8 h-8 text-[#FF4766]" />
          </div>
        </div>
        <h1 className="text-2xl font-black tracking-tight text-white flex items-center justify-center gap-2">
          Heal-Cancer <span className="text-[#FF4766] font-normal text-lg">|</span> Regional
        </h1>
        <p className="text-xs text-slate-400 mt-1.5 font-medium">
          International Cancer Screening & Coordinator Command Portal
        </p>
      </motion.div>

      {/* Desk Selector Pills */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35, delay: 0.1 }}
        className="flex items-center gap-2 p-1.5 rounded-2xl bg-[#141728]/80 border border-white/5 backdrop-blur-md mb-6"
      >
        <button
          type="button"
          onClick={() => {
            setSelectedDesk("nigeria");
            if (email === "coordinator.india@healcancer.org") setEmail("coordinator.nigeria@healcancer.org");
          }}
          className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-semibold transition-all ${
            selectedDesk === "nigeria"
              ? "bg-gradient-to-r from-[#1E2538] to-[#252C42] text-white shadow-md border border-[#FF4766]/30"
              : "text-slate-400 hover:text-white hover:bg-white/5"
          }`}
        >
          <NigeriaFlag className="w-4 h-3 rounded-[2px]" />
          <span>Nigeria Desk</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setSelectedDesk("india");
            if (email === "coordinator.nigeria@healcancer.org") setEmail("coordinator.india@healcancer.org");
          }}
          className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-semibold transition-all ${
            selectedDesk === "india"
              ? "bg-gradient-to-r from-[#1E2538] to-[#252C42] text-white shadow-md border border-[#FF4766]/30"
              : "text-slate-400 hover:text-white hover:bg-white/5"
          }`}
        >
          <IndiaFlag className="w-4 h-3 rounded-[2px]" />
          <span>India Desk</span>
        </button>
      </motion.div>

      {/* Login Card */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.15 }}
        className="bg-[#141728]/95 backdrop-blur-xl border border-white/10 rounded-[28px] p-7 shadow-2xl relative overflow-hidden"
      >
        {/* Subtle Ambient Glow */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-[#FF4766]/10 rounded-full blur-3xl pointer-events-none" />

        <form onSubmit={handleSubmit} className="space-y-5 relative z-10">
          {/* Error Message */}
          <AnimatePresence>
            {errorMsg && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-xs leading-relaxed">
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-400 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Email Field */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2">
              Coordinator Email
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Mail className="w-4 h-4" />
              </div>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={selectedDesk === "nigeria" ? "coordinator.nigeria@healcancer.org" : "coordinator.india@healcancer.org"}
                className="w-full bg-[#0D0F1B] border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[#FF4766]/50 focus:border-[#FF4766] transition-all"
              />
            </div>
          </div>

          {/* Password Field */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-semibold text-slate-300">
                Password
              </label>
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Lock className="w-4 h-4" />
              </div>
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-[#0D0F1B] border border-white/10 rounded-xl pl-10 pr-11 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[#FF4766]/50 focus:border-[#FF4766] transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-white transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Quick Credential Helper in Local Dev */}
          <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/5 text-[11px] text-slate-400 flex items-center justify-between">
            <span className="font-mono text-slate-300">Regional@2026!Secure</span>
            <button
              type="button"
              onClick={() => {
                if (selectedDesk === "nigeria") {
                  setEmail("coordinator.nigeria@healcancer.org");
                } else {
                  setEmail("coordinator.india@healcancer.org");
                }
                setPassword("Regional@2026!Secure");
              }}
              className="text-[#FF4766] hover:underline font-semibold"
            >
              Autofill Test Creds
            </button>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#FF4766] to-[#FF6B81] hover:from-[#E63956] hover:to-[#FF5C77] text-white font-bold text-sm shadow-lg shadow-[#FF4766]/25 transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Authenticating Coordinator...</span>
              </>
            ) : (
              <>
                <span>Enter Regional Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Security Badge */}
        <div className="mt-6 pt-5 border-t border-white/5 flex items-center justify-center gap-2 text-[11px] text-slate-400 font-medium">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Argon2id Encrypted • Strict RBAC Protection</span>
        </div>
      </motion.div>

      {/* Alternative Portals */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.3 }}
        className="text-center mt-6 flex items-center justify-center gap-4 text-xs text-slate-400"
      >
        <a href="/staff/login" className="hover:text-white transition-colors underline-offset-4 hover:underline">
          Hospital Staff Login
        </a>
        <span>•</span>
        <a href="/" className="hover:text-white transition-colors underline-offset-4 hover:underline">
          Return to Home
        </a>
      </motion.div>
    </div>
  );
}

export default function RegionalLoginPage() {
  return (
    <div className="min-h-screen w-full bg-[#0A0C16] flex items-center justify-center relative overflow-hidden select-none py-10">
      {/* Background radial gradients */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-b from-[#1C2340]/40 to-transparent rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-[#FF4766]/5 rounded-full blur-3xl pointer-events-none" />

      <Suspense fallback={<div className="text-white text-sm">Loading portal...</div>}>
        <RegionalLoginForm />
      </Suspense>
    </div>
  );
}

