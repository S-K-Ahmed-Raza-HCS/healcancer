"use client";

import React from "react";
import { motion } from "framer-motion";
import { 
  Heart, 
  Activity, 
  Stethoscope, 
  UserCheck, 
  AlertCircle,
  PhoneCall,
  Sparkles
} from "lucide-react";
import { NigeriaFlag, IndiaFlag } from "@/components/ui/CountryFlags";

interface RegionalTriageOverviewProps {
  totalAssessments: number;
  nigeriaCount: number;
  indiaCount: number;
  urgentPending: number;
  contactedCount: number;
  userCountry?: string | null;
  userName?: string;
  userRole?: string;
  userImageUrl?: string;
  userQualification?: string;
  onFilterCountry?: (c: string) => void;
  onFilterBucket?: (b: string) => void;
}

export function RegionalTriageOverview({
  totalAssessments,
  nigeriaCount,
  indiaCount,
  urgentPending,
  contactedCount,
  userCountry,
  userName = "Dr. Amara Okafor",
  userRole,
  userImageUrl,
  userQualification = "Regional Clinical Director",
  onFilterCountry,
  onFilterBucket,
}: RegionalTriageOverviewProps) {
  return (
    <div className="mb-7">
      {/* Top Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Regional Triage & Specialists</h2>
          <p className="text-xs text-slate-400">Real-time international clinical triage and oncology network</p>
        </div>
        <div className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-semibold">
          <Sparkles size={13} className="text-amber-500" />
          <span>{totalAssessments} Total Screened</span>
        </div>
      </div>

      {/* Pastel Pills & Featured Specialist Card Grid matching reference screenshot */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {/* 1. Nigeria Desk Stat Card (Soft Mint/Cyan) */}
        {(!userCountry || userCountry === "Nigeria") && (
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onFilterCountry?.("Nigeria")}
            className="cursor-pointer bg-[#DCFCE7]/70 hover:bg-[#DCFCE7] border border-[#BBF7D0] rounded-2xl p-3.5 flex flex-col justify-between transition-all"
          >
            <div className="flex items-center justify-between mb-2">
              <NigeriaFlag className="w-5 h-3.5" />
              <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider">Desk</span>
            </div>
            <div>
              <h4 className="text-lg font-bold text-emerald-950 leading-tight">{nigeriaCount}</h4>
              <p className="text-[11px] font-medium text-emerald-800 mt-0.5">Nigeria Cases</p>
            </div>
          </motion.div>
        )}

        {/* 2. Featured Doctor / Lead Specialist Card (Soft Peach - matching Dr. Segril Grille) */}
        <motion.div
          whileHover={{ scale: 1.02 }}
          className="col-span-2 sm:col-span-1 md:col-span-2 bg-[#FFE5E5] border border-[#FECACA] rounded-2xl p-3.5 flex items-center gap-3.5 shadow-sm"
        >
          <div className="w-12 h-12 rounded-full overflow-hidden bg-white/80 p-0.5 shrink-0 shadow-sm relative flex items-center justify-center">
            {userImageUrl ? (
              <img
                src={userImageUrl}
                alt={userName}
                className="w-full h-full object-cover rounded-full"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                  const fallback = e.currentTarget.parentElement?.querySelector(".avatar-initials");
                  if (fallback) (fallback as HTMLElement).style.display = "flex";
                }}
              />
            ) : null}
            <div
              className={`avatar-initials w-full h-full rounded-full bg-gradient-to-tr from-[#FF4766] to-rose-400 text-white font-bold text-xs flex items-center justify-center shadow-inner ${
                userImageUrl ? "hidden" : "flex"
              }`}
            >
              {userName
                .split(" ")
                .map((n) => n[0])
                .slice(0, 2)
                .join("")}
            </div>
          </div>
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-700 uppercase tracking-wider">
              <span>{userRole || (userCountry ? `${userCountry} Oncology Lead` : "Oncology Lead")}</span>
            </div>
            <h4 className="text-sm font-bold text-slate-900 truncate">{userName}</h4>
            <p className="text-[11px] text-slate-600 truncate">{userQualification}</p>
          </div>
        </motion.div>

        {/* 3. India Desk Stat Card (Soft Amber) */}
        {(!userCountry || userCountry === "India") && (
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onFilterCountry?.("India")}
            className="cursor-pointer bg-[#FEF3C7]/70 hover:bg-[#FEF3C7] border border-[#FDE68A] rounded-2xl p-3.5 flex flex-col justify-between transition-all"
          >
            <div className="flex items-center justify-between mb-2">
              <IndiaFlag className="w-5 h-3.5" />
              <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider">Desk</span>
            </div>
            <div>
              <h4 className="text-lg font-bold text-amber-950 leading-tight">{indiaCount}</h4>
              <p className="text-[11px] font-medium text-amber-800 mt-0.5">India Cases</p>
            </div>
          </motion.div>
        )}

        {/* 4. Urgent High Priority (Soft Coral) */}
        <motion.div
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onFilterBucket?.("HIGH")}
          className="cursor-pointer bg-[#FEE2E2]/70 hover:bg-[#FEE2E2] border border-[#FECACA] rounded-2xl p-3.5 flex flex-col justify-between transition-all"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="w-6 h-6 rounded-lg bg-rose-500 text-white flex items-center justify-center">
              <AlertCircle size={14} />
            </div>
            <span className="text-[10px] font-bold text-rose-800 uppercase tracking-wider">Triage</span>
          </div>
          <div>
            <h4 className="text-lg font-bold text-rose-950 leading-tight">{urgentPending}</h4>
            <p className="text-[11px] font-medium text-rose-800 mt-0.5">Urgent Pending</p>
          </div>
        </motion.div>

        {/* 5. Contacted / Followed Up (Soft Lavender) */}
        <motion.div
          whileHover={{ scale: 1.02 }}
          className="bg-[#EDE9FE]/70 border border-[#DDD6FE] rounded-2xl p-3.5 flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="w-6 h-6 rounded-lg bg-purple-600 text-white flex items-center justify-center">
              <UserCheck size={14} />
            </div>
            <span className="text-[10px] font-bold text-purple-800 uppercase tracking-wider">Outreach</span>
          </div>
          <div>
            <h4 className="text-lg font-bold text-purple-950 leading-tight">{contactedCount}</h4>
            <p className="text-[11px] font-medium text-purple-800 mt-0.5">Care Initiated</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

