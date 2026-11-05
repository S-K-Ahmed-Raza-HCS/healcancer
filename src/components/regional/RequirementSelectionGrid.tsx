"use client";

import React from "react";
import { motion } from "framer-motion";
import { 
  Globe, 
  Flame, 
  PhoneCall, 
  Stethoscope, 
  CheckCircle2, 
  BarChart3,
  Search,
  Building2,
  HeartHandshake
} from "lucide-react";
import { NigeriaFlag, IndiaFlag } from "@/components/ui/CountryFlags";

export interface RequirementOption {
  id: string;
  label: string;
  sublabel?: string;
  icon: React.ReactNode;
  category: "country" | "triage" | "status" | "utility";
}

interface RequirementSelectionGridProps {
  selectedId: string;
  onSelect: (id: string) => void;
  searchTerm: string;
  onSearchChange: (val: string) => void;
  userCountry?: string | null;
  nigeriaCount?: number;
  indiaCount?: number;
  urgentCount?: number;
}

export function RequirementSelectionGrid({
  selectedId,
  onSelect,
  searchTerm,
  onSearchChange,
  userCountry,
  nigeriaCount = 0,
  indiaCount = 0,
  urgentCount = 0,
}: RequirementSelectionGridProps) {
  const allOptions: RequirementOption[] = [
    {
      id: "Nigeria",
      label: "Nigeria Desk",
      sublabel: `${nigeriaCount} active`,
      category: "country",
      icon: <NigeriaFlag className="w-6 h-4.5" />,
    },
    {
      id: "India",
      label: "India Desk",
      sublabel: `${indiaCount} active`,
      category: "country",
      icon: <IndiaFlag className="w-6 h-4.5" />,
    },
    {
      id: "ALL",
      label: "Global Roster",
      sublabel: "All countries",
      category: "country",
      icon: <Globe size={20} className="stroke-[2]" />,
    },
    {
      id: "HIGH",
      label: "Urgent Triage",
      sublabel: `${urgentCount} priority`,
      category: "triage",
      icon: <Flame size={20} className="text-rose-500" />,
    },
    {
      id: "PENDING",
      label: "Call Queue",
      sublabel: "Not contacted",
      category: "status",
      icon: <PhoneCall size={20} className="text-amber-500" />,
    },
    {
      id: "DOCTORS",
      label: "Oncology Link",
      sublabel: "Referral docs",
      category: "utility",
      icon: <Stethoscope size={20} className="text-blue-500" />,
    },
    {
      id: "HOSPITALS",
      label: "Hospitals & NGOs",
      sublabel: "Directory",
      category: "utility",
      icon: <Building2 size={20} className="text-emerald-600" />,
    },
    {
      id: "INQUIRIES",
      label: "Patient Leads",
      sublabel: "Consultations",
      category: "status",
      icon: <HeartHandshake size={20} className="text-rose-500" />,
    },
    {
      id: "COMPLETED",
      label: "Care Done",
      sublabel: "Followed up",
      category: "status",
      icon: <CheckCircle2 size={20} className="text-emerald-500" />,
    },
    {
      id: "ANALYTICS",
      label: "Desk Metrics",
      sublabel: "Performance",
      category: "utility",
      icon: <BarChart3 size={20} className="text-purple-500" />,
    },
  ];

  const options = allOptions.filter((opt) => {
    if (userCountry) {
      if (opt.id === "Nigeria" && userCountry !== "Nigeria") return false;
      if (opt.id === "India" && userCountry !== "India") return false;
      if (opt.id === "ALL") return false;
    }
    return true;
  });

  return (
    <div className="w-full lg:w-72 xl:w-80 border-r border-slate-100 p-6 flex flex-col justify-between shrink-0 bg-[#FAFAFC]/60">
      <div>
        {/* Header matching image */}
        <div className="mb-5">
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">What do you need?</h2>
          <p className="text-xs text-slate-400 mt-0.5">Select your requirement</p>
        </div>

        {/* Search Input */}
        <div className="relative mb-5">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search patient, phone..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs bg-white rounded-xl border border-slate-200/80 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400 transition-all placeholder:text-slate-400"
          />
        </div>

        {/* 2-Column Squircle Cards Grid */}
        <div className="grid grid-cols-2 gap-3.5">
          {options.map((opt) => {
            const isSelected = selectedId === opt.id;
            return (
              <motion.button
                key={opt.id}
                type="button"
                whileHover={{ scale: 1.03, y: -1 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onSelect(opt.id)}
                className={`relative flex flex-col items-center justify-center p-4 rounded-2xl transition-all duration-200 text-center ${
                  isSelected
                    ? "bg-[#161928] text-white shadow-md shadow-[#161928]/20"
                    : "bg-white hover:bg-slate-50/80 border border-slate-100 shadow-sm text-slate-700"
                }`}
              >
                {/* Circular Icon Container */}
                <div
                  className={`w-11 h-11 rounded-full flex items-center justify-center mb-2.5 transition-colors ${
                    isSelected ? "bg-white/10 text-white" : "bg-slate-50 text-slate-700"
                  }`}
                >
                  {opt.icon}
                </div>

                <span className="text-xs font-bold leading-tight line-clamp-1">{opt.label}</span>
                {opt.sublabel && (
                  <span
                    className={`text-[10px] mt-0.5 ${
                      isSelected ? "text-slate-300" : "text-slate-400"
                    }`}
                  >
                    {opt.sublabel}
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Desk Status Chip at bottom of column 1 */}
      <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
        <span className="flex items-center gap-1.5 font-medium">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          Desk Active
        </span>
        <span className="text-slate-400 font-mono text-[10px]">Secure v2.1</span>
      </div>
    </div>
  );
}

