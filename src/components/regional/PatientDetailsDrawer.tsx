"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  X, 
  Phone, 
  MessageSquare, 
  Mail, 
  AlertTriangle, 
  CheckCircle2, 
  Activity, 
  Clock, 
  Save, 
  FileText,
  User,
  ShieldCheck,
  Calendar,
  MapPin,
  Tag
} from "lucide-react";
import { NigeriaFlag, IndiaFlag } from "@/components/ui/CountryFlags";
import { RiskAssessmentItem } from "./PatientRiskFeed";
import { getFormattedResponses } from "@/lib/risk/questionLookup";

interface PatientDetailsDrawerProps {
  assessment: RiskAssessmentItem | null;
  onClose: () => void;
  onUpdateStatus: (id: string, newStatus: number, notes?: string) => Promise<void>;
}

export function PatientDetailsDrawer({
  assessment,
  onClose,
  onUpdateStatus,
}: PatientDetailsDrawerProps) {
  if (!assessment) return null;

  const [status, setStatus] = useState<number>(assessment.status);
  const [notes, setNotes] = useState<string>(assessment.contactNotes || "");
  const [saving, setSaving] = useState(false);

  const isNigeria = assessment.country === "Nigeria";
  const isHigh = assessment.bucket === "HIGH" || assessment.bucket === "URGENT" || assessment.bucket === "DANGEROUS";
  const isMedium = assessment.bucket === "MEDIUM";

  const formattedResponses = getFormattedResponses(assessment.answers, assessment.gender);
  const abnormalCount = formattedResponses.filter((r) => r.isAbnormal).length;

  const handleSave = async () => {
    setSaving(true);
    try {
      await onUpdateStatus(assessment.id, status, notes);
    } finally {
      setSaving(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity"
        />

        {/* Sliding Panel */}
        <motion.div
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ type: "spring", damping: 30, stiffness: 300 }}
          className="relative w-full max-w-xl bg-white h-full shadow-2xl flex flex-col z-10 overflow-hidden"
        >
          {/* Header */}
          <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[#161928] text-white flex items-center justify-center font-bold text-base shadow-sm">
                {assessment.name.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-lg text-slate-900">{assessment.name}</h3>
                  {isNigeria ? (
                    <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-full font-semibold">
                      <NigeriaFlag className="w-3.5 h-2.5" /> Nigeria
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 bg-amber-50 text-amber-800 border border-amber-200 rounded-full font-semibold">
                      <IndiaFlag className="w-3.5 h-2.5" /> India
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 font-mono mt-0.5">{assessment.phone} {assessment.email ? `• ${assessment.email}` : ''}</p>
                {(assessment.state || assessment.lga || assessment.program) && (
                  <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                    {(assessment.state || assessment.lga) && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-800 border border-indigo-200/70">
                        <MapPin size={11} className="shrink-0" />
                        {[assessment.state, assessment.lga].filter(Boolean).join(" • ")}
                      </span>
                    )}
                    {assessment.program && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-md bg-purple-50 text-purple-800 border border-purple-200/70">
                        <Tag size={11} className="shrink-0" />
                        {assessment.program}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-50 transition-colors shadow-xs"
            >
              <X size={18} />
            </button>
          </div>

          {/* Scrollable Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide modal-no-scrollbar">
            {/* Risk Assessment Banner */}
            <div
              className={`rounded-2xl p-4 border transition-colors ${
                isHigh
                  ? "bg-[#FFE5E5] border-[#FECACA] text-rose-950"
                  : isMedium
                  ? "bg-[#FEF3C7] border-[#FDE68A] text-amber-950"
                  : "bg-[#DCFCE7] border-[#BBF7D0] text-emerald-950"
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                  {isHigh && <AlertTriangle size={16} className="text-rose-600" />}
                  {isMedium && <Activity size={16} className="text-amber-600" />}
                  {!isHigh && !isMedium && <CheckCircle2 size={16} className="text-emerald-600" />}
                  {assessment.bucket} RISK SEVERITY
                </span>
                {assessment.score !== undefined && assessment.score !== null && (
                  <span className="text-xs font-mono font-bold px-2 py-0.5 bg-white/70 rounded-md">
                    Score: {assessment.score}
                  </span>
                )}
              </div>
              <p className="text-xs font-medium leading-relaxed opacity-90">
                {assessment.recommendedAction || "Consult oncologist for confirmatory diagnosis and staging."}
              </p>
            </div>

            {/* Quick Contact Bar */}
            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 flex items-center justify-between">
              <div>
                <h5 className="text-xs font-bold text-slate-800">Direct Patient Channels</h5>
                <p className="text-[11px] text-slate-400">1-click international contact</p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={`https://wa.me/${assessment.phone.replace(/[^\d+]/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-[#25D366] text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs hover:bg-[#20ba59]"
                >
                  <MessageSquare size={14} />
                  <span>WhatsApp</span>
                </a>
                <a
                  href={`tel:${assessment.phone.replace(/[^\d+]/g, "")}`}
                  className="px-3 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs hover:bg-blue-700"
                >
                  <Phone size={14} />
                  <span>Call</span>
                </a>
              </div>
            </div>

            {/* Status & Coordinator Notes Section */}
            <div className="border border-slate-100 rounded-2xl p-5 bg-white shadow-xs space-y-4">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <Clock size={15} className="text-slate-500" />
                Coordination & Contact Workflow
              </h4>

              {/* Status Selector Pills */}
              <div>
                <label className="text-xs font-medium text-slate-600 block mb-2">Follow-up Status</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { val: 0, label: "Not Contacted", color: "border-slate-300" },
                    { val: 1, label: "Contacted", color: "border-emerald-500 bg-emerald-50 text-emerald-800" },
                    { val: 2, label: "Escalated", color: "border-rose-500 bg-rose-50 text-rose-800" },
                    { val: 3, label: "Completed", color: "border-blue-500 bg-blue-50 text-blue-800" },
                  ].map((s) => (
                    <button
                      key={s.val}
                      type="button"
                      onClick={() => setStatus(s.val)}
                      className={`py-2 px-2.5 text-xs font-semibold rounded-xl border text-center transition-all ${
                        status === s.val
                          ? `${s.color} ring-2 ring-slate-900/10 font-bold shadow-xs`
                          : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Notes Input */}
              <div>
                <label className="text-xs font-medium text-slate-600 block mb-1.5">
                  Coordinator Contact Log & Notes
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Record call summary, patient concerns, scheduled appointment, or referral hospital..."
                  className="w-full p-3 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400 transition-all placeholder:text-slate-400"
                />
              </div>

              {/* Save Button */}
              <button
                type="button"
                disabled={saving}
                onClick={handleSave}
                className="w-full py-2.5 rounded-xl bg-[#161928] hover:bg-[#2B314C] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all disabled:opacity-50 shadow-sm"
              >
                <Save size={14} />
                <span>{saving ? "Saving Changes..." : "Save Coordinator Status & Notes"}</span>
              </button>
            </div>

            {/* Clinical Answers Breakdown */}
            <div className="border border-slate-200/80 rounded-2xl p-5 bg-white shadow-xs">
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
                <div>
                  <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <FileText size={15} className="text-slate-700" />
                    Clinical Screening Responses
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Full question summary mapped with patient answers & clinical findings.
                  </p>
                </div>
                {formattedResponses.length > 0 && (
                  <span
                    className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${
                      abnormalCount > 0
                        ? "bg-rose-50 text-rose-800 border-rose-200"
                        : "bg-emerald-50 text-emerald-800 border-emerald-200"
                    }`}
                  >
                    {abnormalCount > 0 ? `${abnormalCount} Symptoms Flagged` : "All Normal"}
                  </span>
                )}
              </div>

              {formattedResponses.length > 0 ? (
                <div className="space-y-3">
                  {formattedResponses.map((item) => (
                    <div
                      key={item.questionId}
                      className={`p-3.5 rounded-xl border transition-all ${
                        item.severity === "HIGH"
                          ? "bg-rose-50/70 border-rose-200"
                          : item.severity === "MEDIUM"
                          ? "bg-amber-50/70 border-amber-200"
                          : item.severity === "LOW"
                          ? "bg-blue-50/50 border-blue-200"
                          : "bg-slate-50/60 border-slate-200/70"
                      }`}
                    >
                      {/* Question Header & Category */}
                      <div className="flex items-start justify-between gap-2 mb-1.5">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span
                            className={`text-[10px] font-black px-1.5 py-0.5 rounded tracking-wide ${
                              item.severity === "HIGH"
                                ? "bg-rose-600 text-white"
                                : item.severity === "MEDIUM"
                                ? "bg-amber-600 text-white"
                                : "bg-slate-800 text-white"
                            }`}
                          >
                            {item.questionNumber}
                          </span>
                          <span className="text-[11px] font-bold text-slate-500 truncate">
                            {item.categoryLabel}
                          </span>
                        </div>

                        {item.score > 0 && (
                          <span
                            className={`text-[10px] font-black px-2 py-0.5 rounded-full shrink-0 ${
                              item.severity === "HIGH"
                                ? "bg-rose-100 text-rose-800 border border-rose-200"
                                : "bg-amber-100 text-amber-800 border border-amber-200"
                            }`}
                          >
                            +{item.score} pts
                          </span>
                        )}
                      </div>

                      {/* Question Text */}
                      <p className="text-xs font-bold text-slate-900 leading-snug mb-2">
                        {item.questionText}
                      </p>

                      {/* Output / Selected Answer */}
                      <div className="flex items-center justify-between pt-2 border-t border-slate-200/50 text-xs gap-3">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider shrink-0">
                          Selected Answer:
                        </span>
                        <span
                          className={`font-bold px-2.5 py-1 rounded-lg text-xs text-right break-words ${
                            item.severity === "HIGH"
                              ? "bg-rose-100 text-rose-950 border border-rose-200/80 shadow-2xs"
                              : item.severity === "MEDIUM"
                              ? "bg-amber-100 text-amber-950 border border-amber-200/80 shadow-2xs"
                              : item.severity === "LOW"
                              ? "bg-blue-100 text-blue-950 border border-blue-200/80 shadow-2xs"
                              : "bg-white text-slate-700 border border-slate-200/80"
                          }`}
                        >
                          {item.answerLabel}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 py-4 text-center">
                  No screening responses available for this record.
                </p>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

