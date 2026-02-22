"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useRiskStore } from "@/lib/store/useRiskStore";
import { Mars, Venus, Info } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function GenderSelectionPage() {
  const router = useRouter();
  const { setGender, reset } = useRiskStore();

  const handleSelection = (gender: "MEN" | "WOMEN") => {
    reset();
    setGender(gender);
    router.push("/risk-check/consent");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex flex-col items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Free Cancer Risk Check</h1>
          <p className="text-gray-600">Early detection saves lives</p>
        </div>

        <div className="grid gap-6">
          {/* Men Risk Check */}
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="group cursor-pointer"
            onClick={() => handleSelection("MEN")}
          >
            <div className="bg-white/70 backdrop-blur-xl border border-white/40 rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 border-l-4 border-l-blue-600">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-blue-100 text-blue-600 rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-colors">
                  <Mars size={24} />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">For Men</h3>
                  <p className="text-sm text-gray-500">Prostate, Testicular, Colon & more</p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Women Risk Check */}
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="group cursor-pointer"
            onClick={() => handleSelection("WOMEN")}
          >
            <div className="bg-white/70 backdrop-blur-xl border border-white/40 rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 border-l-4 border-l-pink-500">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-pink-100 text-pink-600 rounded-xl group-hover:bg-pink-500 group-hover:text-white transition-colors">
                  <Venus size={24} />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">For Women</h3>
                  <p className="text-sm text-gray-500">Breast, Cervical, Ovarian & more</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        <div className="mt-12 bg-blue-50/50 backdrop-blur-sm border border-blue-100 rounded-xl p-4 flex gap-3">
          <Info className="text-blue-600 shrink-0" size={20} />
          <p className="text-xs text-gray-600 leading-relaxed">
            This screening tool is based on international medical guidelines and is designed to identify potential warning signs. It is NOT a replacement for professional medical diagnosis.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
