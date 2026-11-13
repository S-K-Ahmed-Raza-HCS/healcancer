"use client";

import { useState, useEffect, Suspense } from "react";
import { motion } from "framer-motion";
import { useRouter, useSearchParams } from "next/navigation";
import { useRiskStore } from "@/lib/store/useRiskStore";
import { Mars, Venus, Info, Check, Globe, Lock, MapPin, Tag, X } from "lucide-react";
import { IndiaFlag, NigeriaFlag } from "@/components/ui/CountryFlags";
import { normalizeNigeriaState, normalizeNigeriaLga } from "@/lib/locations/nigeria";
import { normalizeIndiaState } from "@/lib/locations/india";

type CountryOption = "India" | "Nigeria";

function RiskCheckContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setGender, setCountry, setProgram, setCampLocation, clearCampLocation, campLocation, program, reset } = useRiskStore();
  const [selectedCountry, setSelectedCountry] = useState<CountryOption | null>(null);

  useEffect(() => {
    const qCountry = searchParams.get("country");
    const qState = searchParams.get("state");
    const qLga = searchParams.get("lga");
    const qProgram = searchParams.get("program")?.trim() || undefined;

    let resolvedCountry: CountryOption | null = null;
    if (qCountry?.toLowerCase() === "nigeria") resolvedCountry = "Nigeria";
    else if (qCountry?.toLowerCase() === "india") resolvedCountry = "India";
    else if (qState && normalizeNigeriaState(qState)) resolvedCountry = "Nigeria";

    if (resolvedCountry === "Nigeria") {
      setSelectedCountry("Nigeria");
      setCountry("Nigeria");
      const normState = normalizeNigeriaState(qState);
      const normLga = normState ? normalizeNigeriaLga(normState, qLga) : null;
      if (normState) {
        setCampLocation({
          country: "Nigeria",
          state: normState,
          lga: normLga || undefined,
          program: qProgram,
        });
      }
      if (qProgram) setProgram(qProgram);
      return;
    }

    if (resolvedCountry === "India") {
      setSelectedCountry("India");
      setCountry("India");
      const normState = normalizeIndiaState(qState);
      if (normState) {
        setCampLocation({
          country: "India",
          state: normState,
          lga: qLga?.trim() || undefined,
          program: qProgram,
        });
      }
      if (qProgram) setProgram(qProgram);
      return;
    }

    if (qProgram) {
      setProgram(qProgram);
    }

    if (!selectedCountry && campLocation?.country) {
      setSelectedCountry(campLocation.country);
    }
  }, [searchParams, campLocation?.country, setCampLocation, setCountry, setProgram]);

  const handleCountrySelect = (country: CountryOption) => {
    setSelectedCountry(country);
    if (campLocation && campLocation.country !== country) {
      clearCampLocation();
    }
  };

  const handleGenderSelect = (gender: "MEN" | "WOMEN") => {
    if (!selectedCountry) return;
    reset();
    setCountry(selectedCountry);
    setGender(gender);
    router.push("/risk-check/consent");
  };

  const activeCamp = campLocation && (!selectedCountry || campLocation.country === selectedCountry) ? campLocation : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50/50 to-blue-100 flex flex-col items-center justify-center p-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="max-w-md w-full"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-100/80 text-blue-700 rounded-full text-xs font-semibold uppercase tracking-wider mb-3">
            <Globe size={13} />
            <span>Global Screening Protocol</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Free Cancer Risk Check</h1>
          <p className="text-gray-600 text-sm">Early detection saves lives</p>

          {(activeCamp || program) && (
            <div className="mt-3 inline-flex flex-wrap items-center justify-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium">
              {activeCamp && (
                <span className="inline-flex items-center gap-1">
                  <MapPin size={12} className="text-emerald-600 shrink-0" />
                  <span>
                    {activeCamp.state}
                    {activeCamp.lga ? ` • ${activeCamp.lga}` : ""}
                  </span>
                </span>
              )}
              {(activeCamp?.program || program) && (
                <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                  {activeCamp && <span>•</span>}
                  <Tag size={11} />
                  <span>{activeCamp?.program || program}</span>
                </span>
              )}
              <button
                type="button"
                onClick={clearCampLocation}
                className="ml-1 text-emerald-600 hover:text-emerald-900 p-0.5 rounded-full"
                title="Clear saved camp location"
              >
                <X size={12} />
              </button>
            </div>
          )}
        </div>

        {/* Step 1: Country Selection */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3 px-1">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-700 flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[11px] font-bold">1</span>
              Select Your Country
            </span>
            {selectedCountry && (
              <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
                <Check size={14} className="stroke-[3]" /> Selected: {selectedCountry}
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* India Button */}
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleCountrySelect("India")}
              className={`relative flex items-center justify-between p-4 rounded-2xl border transition-all duration-200 text-left ${
                selectedCountry === "India"
                  ? "bg-white border-blue-600 shadow-md ring-2 ring-blue-600/30"
                  : "bg-white/70 hover:bg-white border-white/60 hover:border-blue-200 shadow-sm"
              }`}
            >
              <div className="flex items-center gap-3">
                <IndiaFlag className="w-8 h-6" />
                <div>
                  <h3 className="font-semibold text-gray-900 text-base leading-tight">India</h3>
                  <p className="text-[11px] text-gray-500">Bharat</p>
                </div>
              </div>
              {selectedCountry === "India" && (
                <div className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0">
                  <Check size={12} className="stroke-[3]" />
                </div>
              )}
            </motion.button>

            {/* Nigeria Button */}
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleCountrySelect("Nigeria")}
              className={`relative flex items-center justify-between p-4 rounded-2xl border transition-all duration-200 text-left ${
                selectedCountry === "Nigeria"
                  ? "bg-white border-blue-600 shadow-md ring-2 ring-blue-600/30"
                  : "bg-white/70 hover:bg-white border-white/60 hover:border-blue-200 shadow-sm"
              }`}
            >
              <div className="flex items-center gap-3">
                <NigeriaFlag className="w-8 h-6" />
                <div>
                  <h3 className="font-semibold text-gray-900 text-base leading-tight">Nigeria</h3>
                  <p className="text-[11px] text-gray-500">Nigeria</p>
                </div>
              </div>
              {selectedCountry === "Nigeria" && (
                <div className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0">
                  <Check size={12} className="stroke-[3]" />
                </div>
              )}
            </motion.button>
          </div>
        </div>

        {/* Step 2: Gender Selection */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3 px-1">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-700 flex items-center gap-1.5">
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold ${
                selectedCountry ? "bg-blue-600 text-white" : "bg-gray-300 text-gray-600"
              }`}>2</span>
              Select Gender
            </span>
            {!selectedCountry && (
              <span className="text-xs text-amber-600 font-medium flex items-center gap-1">
                <Lock size={12} /> Select country first
              </span>
            )}
          </div>

          <div className="grid gap-4">
            {/* Men Risk Check */}
            <motion.div
              whileHover={selectedCountry ? { scale: 1.02 } : {}}
              whileTap={selectedCountry ? { scale: 0.98 } : {}}
              className={`group transition-all duration-300 ${
                selectedCountry ? "cursor-pointer opacity-100" : "cursor-not-allowed opacity-50 pointer-events-none"
              }`}
              onClick={() => handleGenderSelect("MEN")}
            >
              <div className="bg-white/80 backdrop-blur-xl border border-white/50 rounded-2xl p-5 shadow-lg hover:shadow-xl transition-all duration-300 border-l-4 border-l-blue-600">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-blue-100 text-blue-600 rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-colors">
                      <Mars size={24} />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">For Men</h3>
                      <p className="text-xs text-gray-500">Prostate, Testicular, Colon & more</p>
                    </div>
                  </div>
                  {selectedCountry && (
                    <span className="text-xs font-semibold text-blue-600 group-hover:translate-x-1 transition-transform">
                      Start &rarr;
                    </span>
                  )}
                </div>
              </div>
            </motion.div>

            {/* Women Risk Check */}
            <motion.div
              whileHover={selectedCountry ? { scale: 1.02 } : {}}
              whileTap={selectedCountry ? { scale: 0.98 } : {}}
              className={`group transition-all duration-300 ${
                selectedCountry ? "cursor-pointer opacity-100" : "cursor-not-allowed opacity-50 pointer-events-none"
              }`}
              onClick={() => handleGenderSelect("WOMEN")}
            >
              <div className="bg-white/80 backdrop-blur-xl border border-white/50 rounded-2xl p-5 shadow-lg hover:shadow-xl transition-all duration-300 border-l-4 border-l-pink-500">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-pink-100 text-pink-600 rounded-xl group-hover:bg-pink-500 group-hover:text-white transition-colors">
                      <Venus size={24} />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">For Women</h3>
                      <p className="text-xs text-gray-500">Breast, Cervical, Ovarian & more</p>
                    </div>
                  </div>
                  {selectedCountry && (
                    <span className="text-xs font-semibold text-pink-600 group-hover:translate-x-1 transition-transform">
                      Start &rarr;
                    </span>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Disclaimer Notice */}
        <div className="bg-blue-50/60 backdrop-blur-sm border border-blue-100 rounded-xl p-4 flex gap-3">
          <Info className="text-blue-600 shrink-0" size={18} />
          <p className="text-xs text-gray-600 leading-relaxed">
            This screening tool is based on international medical guidelines and is designed to identify potential warning signs. It is NOT a replacement for professional medical diagnosis.
          </p>
        </div>
      </motion.div>
    </div>
  );
}

export default function GenderSelectionPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50/50 to-blue-100" />}>
      <RiskCheckContent />
    </Suspense>
  );
}
