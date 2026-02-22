"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { ShieldCheck, AlertCircle, ArrowRight, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ConsentPage() {
  const router = useRouter();
  const [agreed, setAgreed] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex flex-col items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full bg-white/80 backdrop-blur-xl border border-white/40 rounded-3xl p-8 shadow-2xl"
      >
        <div className="flex justify-center mb-6">
          <div className="p-4 bg-blue-600/10 rounded-full text-blue-600">
            <ShieldCheck size={40} />
          </div>
        </div>

        <h2 className="text-2xl font-bold text-center text-gray-900 mb-6">Informed Consent</h2>

        <div className="space-y-4 mb-8">
          <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4">
            <p className="text-sm text-gray-700 leading-relaxed">
              I agree to provide my information for cancer risk screening. This tool uses structured algorithms to identify potential risk factors and warning signs.
            </p>
          </div>

          <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 flex gap-3">
            <AlertCircle className="text-amber-600 shrink-0" size={20} />
            <p className="text-sm text-amber-800 font-medium">
              Important: This tool is NOT a medical diagnosis and does not replace professional consultation with a doctor.
            </p>
          </div>
        </div>

        <label className="flex items-start gap-3 cursor-pointer group mb-8">
          <div className="relative flex items-center mt-0.5">
            <input
              type="checkbox"
              className="peer h-5 w-5 cursor-pointer appearance-none rounded-md border border-gray-300 bg-white transition-all checked:border-blue-600 checked:bg-blue-600 focus:outline-none"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
            />
            <svg
              className="absolute h-3.5 w-3.5 pointer-events-none opacity-0 peer-checked:opacity-100 text-white left-0.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="4"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <span className="text-sm text-gray-600 select-none group-hover:text-gray-900 transition-colors">
            I understand and agree to the terms mentioned above.
          </span>
        </label>

        <div className="flex gap-4">
          <Button
            variant="outline"
            className="flex-1 rounded-xl h-12"
            onClick={() => router.back()}
          >
            <ArrowLeft size={18} className="mr-2" />
            Back
          </Button>
          <Button
            className="flex-1 bg-blue-600 hover:bg-blue-700 rounded-xl h-12"
            disabled={!agreed}
            onClick={() => router.push("/risk-check/profile")}
          >
            Continue
            <ArrowRight size={18} className="ml-2" />
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
