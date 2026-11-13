"use client";

import React from "react";
import { motion } from "framer-motion";
import { 
  Phone, 
  MessageSquare, 
  Mail, 
  Eye, 
  Clock, 
  Calendar as CalendarIcon, 
  AlertTriangle, 
  CheckCircle2, 
  Activity,
  Mars,
  Venus,
  ShieldAlert,
  MapPin,
  Tag
} from "lucide-react";
import { NigeriaFlag, IndiaFlag } from "@/components/ui/CountryFlags";

export interface RiskAssessmentItem {
  id: string;
  name: string;
  age: number;
  phone: string;
  gender: string;
  country?: string | null;
  state?: string | null;
  lga?: string | null;
  program?: string | null;
  bucket: string;
  score?: number | null;
  status: number; // 0: Not Contacted, 1: Contacted, 2: Escalated, 3: Completed
  email?: string | null;
  contactNotes?: string | null;
  lastContactedAt?: string | null;
  createdAt: string;
  answers?: Record<string, any>;
  triggerQuestionIds?: string[];
  reasons?: any;
  recommendedAction?: string;
}

interface PatientRiskFeedProps {
  assessments: RiskAssessmentItem[];
  loading: boolean;
  onSelectAssessment: (ra: RiskAssessmentItem) => void;
  onQuickStatusUpdate: (id: string, newStatus: number) => void;
}

function getWhatsAppLink(phone: string, name: string, country?: string | null) {
  let clean = phone.replace(/[^\d+]/g, "");
  if (country === "Nigeria") {
    if (clean.startsWith("0")) {
      clean = "234" + clean.slice(1);
    } else if (clean.startsWith("+234")) {
      clean = clean.slice(1);
    } else if (!clean.startsWith("234")) {
      clean = "234" + clean;
    }
  } else {
    // Default / India
    if (clean.startsWith("+91")) {
      clean = clean.slice(1);
    } else if (!clean.startsWith("91") && clean.length === 10) {
      clean = "91" + clean;
    }
  }

  const message = encodeURIComponent(
    `Hello ${name}, I am reaching out from Heal-Cancer International Support regarding your cancer risk check screening. We are following up to provide free clinical guidance and discuss your report recommendations. Are you available for a brief conversation?`
  );
  return `https://wa.me/${clean}?text=${message}`;
}

export function PatientRiskFeed({
  assessments,
  loading,
  onSelectAssessment,
  onQuickStatusUpdate,
}: PatientRiskFeedProps) {
  if (loading) {
    return (
      <div className="py-16 text-center">
        <div className="w-10 h-10 border-3 border-slate-200 border-t-slate-800 rounded-full animate-spin mx-auto mb-3" />
        <p className="text-xs text-slate-500 font-medium">Loading regional screening feed...</p>
      </div>
    );
  }

  if (assessments.length === 0) {
    return (
      <div className="py-16 text-center bg-slate-50/70 border border-slate-100 rounded-3xl p-8">
        <ShieldAlert size={36} className="text-slate-400 mx-auto mb-3" />
        <h4 className="text-base font-bold text-slate-800">No Risk Screenings Found</h4>
        <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
          No patients match the current country or triage filter. Select a different requirement or search term.
        </p>
      </div>
    );
  }

  return (
    <div>
      {/* Header matching 'Your Appointments' */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-xl font-bold text-slate-900 tracking-tight">Recent Screening Feed</h3>
          <p className="text-xs text-slate-400">Patients awaiting coordinator follow-up and clinical review</p>
        </div>
        <span className="text-xs font-semibold text-slate-500">
          Showing {assessments.length} cases
        </span>
      </div>

      {/* Grid of Elevated Patient Cards (Matching Card Style in Reference) */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {assessments.map((ra) => {
          const isNigeria = ra.country === "Nigeria";
          const isHigh = ra.bucket === "HIGH" || ra.bucket === "URGENT" || ra.bucket === "DANGEROUS";
          const isMedium = ra.bucket === "MEDIUM";
          const formattedDate = new Date(ra.createdAt).toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric",
          });
          const formattedTime = new Date(ra.createdAt).toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
          });

          return (
            <motion.div
              key={ra.id}
              whileHover={{ y: -3, scale: 1.01 }}
              transition={{ duration: 0.2 }}
              className="bg-white border border-slate-100 rounded-3xl p-5 shadow-sm hover:shadow-xl transition-all flex flex-col justify-between"
            >
              <div>
                {/* Top Row: Avatar & Country Flag Badge */}
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-[#161928] to-[#3A4161] text-white flex items-center justify-center font-bold text-sm shadow-md shrink-0">
                      {ra.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-bold text-slate-900 text-sm truncate">{ra.name}</h4>
                      <p className="text-[11px] text-slate-500 font-mono">{ra.phone}</p>
                    </div>
                  </div>

                  {/* Country Flag Badge */}
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-50 border border-slate-200/80 rounded-full text-[11px] font-semibold text-slate-700 shrink-0">
                    {isNigeria ? (
                      <>
                        <NigeriaFlag className="w-4 h-3" />
                        <span>Nigeria</span>
                      </>
                    ) : (
                      <>
                        <IndiaFlag className="w-4 h-3" />
                        <span>India</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Patient Category / Risk Level Banner (Soft Pink Banner matching image) */}
                <div
                  className={`rounded-xl p-2.5 mb-3 text-center transition-colors ${
                    isHigh
                      ? "bg-[#FFE5E5] text-rose-900"
                      : isMedium
                      ? "bg-[#FEF3C7] text-amber-900"
                      : "bg-[#DCFCE7] text-emerald-900"
                  }`}
                >
                  <div className="flex items-center justify-center gap-1.5 text-xs font-bold">
                    {isHigh && <AlertTriangle size={14} className="text-rose-600 shrink-0" />}
                    {isMedium && <Activity size={14} className="text-amber-600 shrink-0" />}
                    {!isHigh && !isMedium && <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />}
                    <span className="uppercase tracking-wider">
                      {isHigh ? "High Clinical Risk" : isMedium ? "Moderate Risk" : "Routine Risk"}
                    </span>
                  </div>
                  <p className="text-[10px] opacity-80 mt-0.5 truncate">
                    {ra.recommendedAction || "Oncology Consultation Advised"}
                  </p>
                </div>

                {/* Metadata Pills: Gender, Age, Date & Time */}
                <div className="grid grid-cols-2 gap-2 text-center text-[11px] mb-4">
                  <div className="bg-slate-50 border border-slate-100 rounded-xl py-1.5 px-2">
                    <span className="text-[10px] text-slate-400 block font-medium">PROFILE</span>
                    <span className="font-semibold text-slate-800 flex items-center justify-center gap-1 mt-0.5">
                      {ra.gender === "MEN" ? <Mars size={12} className="text-blue-500" /> : <Venus size={12} className="text-pink-500" />}
                      {ra.gender} • {ra.age}y
                    </span>
                  </div>

                  <div className="bg-slate-50 border border-slate-100 rounded-xl py-1.5 px-2">
                    <span className="text-[10px] text-slate-400 block font-medium">SCREENED</span>
                    <span className="font-semibold text-slate-800 block mt-0.5 truncate">
                      {formattedDate}
                    </span>
                  </div>
                </div>

                {/* Location (State / LGA) & Program Pills */}
                {(ra.state || ra.lga || ra.program) && (
                  <div className="flex flex-wrap items-center gap-1.5 mb-3">
                    {(ra.state || ra.lga) && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50/80 border border-indigo-100 text-[11px] font-semibold text-indigo-800 max-w-full truncate">
                        <MapPin size={11} className="shrink-0 text-indigo-600" />
                        <span className="truncate">
                          {[ra.state, ra.lga].filter(Boolean).join(" • ")}
                        </span>
                      </span>
                    )}
                    {ra.program && (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-purple-50 border border-purple-100 text-[10px] font-bold text-purple-700 max-w-full truncate">
                        <Tag size={10} className="shrink-0" />
                        <span className="truncate">{ra.program}</span>
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Bottom Communication Bar (Dark Pills matching reference image) */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-1.5">
                {/* 1-Click WhatsApp Button */}
                <a
                  href={getWhatsAppLink(ra.phone, ra.name, ra.country)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    if (ra.status === 0) onQuickStatusUpdate(ra.id, 1);
                  }}
                  title="Direct WhatsApp Message"
                  className="w-9 h-9 rounded-full bg-[#25D366]/10 hover:bg-[#25D366] text-[#25D366] hover:text-white flex items-center justify-center transition-all shadow-sm"
                >
                  <MessageSquare size={16} />
                </a>

                {/* 1-Click Phone Call Button */}
                <a
                  href={`tel:${ra.phone.replace(/[^\d+]/g, "")}`}
                  onClick={() => {
                    if (ra.status === 0) onQuickStatusUpdate(ra.id, 1);
                  }}
                  title="Direct Call"
                  className="w-9 h-9 rounded-full bg-blue-50 hover:bg-blue-600 text-blue-600 hover:text-white flex items-center justify-center transition-all shadow-sm"
                >
                  <Phone size={16} />
                </a>

                {/* 1-Click Email (if available) */}
                {ra.email ? (
                  <a
                    href={`mailto:${ra.email}?subject=Heal-Cancer%20Risk%20Screening%20Follow-up`}
                    title="Send Email"
                    className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-800 text-slate-700 hover:text-white flex items-center justify-center transition-all shadow-sm"
                  >
                    <Mail size={16} />
                  </a>
                ) : (
                  <div className="w-9 h-9 rounded-full bg-slate-50 text-slate-300 flex items-center justify-center cursor-not-allowed">
                    <Mail size={16} />
                  </div>
                )}

                {/* Review Questionnaire Drawer Button (Black pill matching image) */}
                <button
                  type="button"
                  onClick={() => onSelectAssessment(ra)}
                  className="flex-1 ml-1 h-9 rounded-full bg-[#161928] hover:bg-[#2B314C] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-all shadow-sm"
                >
                  <Eye size={14} />
                  <span>Review</span>
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

