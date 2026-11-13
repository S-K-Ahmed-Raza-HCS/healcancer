"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  HeartHandshake,
  Phone,
  MessageCircle,
  Calendar,
  Building2,
  Clock,
  CheckCircle2,
  AlertCircle,
  Search,
  Check,
  ChevronRight,
  Filter,
  User,
  Sparkles,
  PhoneCall,
  CalendarDays,
  Activity,
} from "lucide-react";
import { NigeriaFlag, IndiaFlag } from "@/components/ui/CountryFlags";

export interface ConsultationInquiryItem {
  id: string;
  riskAssessmentId?: string;
  partnerId: string;
  partnerName?: string;
  partnerType?: string;
  patientName: string;
  patientPhone: string;
  patientEmail?: string;
  country: string;
  channel: "PHONE" | "WHATSAPP" | "CALLBACK_REQUEST" | string;
  status: number; // 0: Pending, 1: Contacted, 2: Confirmed, 3: Completed, 4: Cancelled
  preferredDate?: string;
  patientNotes?: string;
  coordinatorNotes?: string;
  createdAt: string;
}

interface ConsultationLeadsFeedProps {
  userCountry?: string;
  userName?: string;
}

const STATUS_CONFIG: Record<
  number,
  { label: string; bg: string; text: string; border: string }
> = {
  0: {
    label: "Pending Contact",
    bg: "bg-amber-50",
    text: "text-amber-800",
    border: "border-amber-200",
  },
  1: {
    label: "Contacted / In Triage",
    bg: "bg-blue-50",
    text: "text-blue-800",
    border: "border-blue-200",
  },
  2: {
    label: "Appointment Confirmed",
    bg: "bg-purple-50",
    text: "text-purple-800",
    border: "border-purple-200",
  },
  3: {
    label: "Care Completed",
    bg: "bg-emerald-50",
    text: "text-emerald-800",
    border: "border-emerald-200",
  },
  4: {
    label: "Cancelled",
    bg: "bg-slate-100",
    text: "text-slate-500",
    border: "border-slate-200",
  },
};

function formatTime(isoStr: string) {
  if (!isoStr || isoStr.startsWith("0001")) return "Recently";
  try {
    const d = new Date(isoStr);
    return d.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  } catch {
    return "Recently";
  }
}

export function ConsultationLeadsFeed({
  userCountry = "Nigeria",
  userName = "Coordinator",
}: ConsultationLeadsFeedProps) {
  const [inquiries, setInquiries] = useState<ConsultationInquiryItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [channelFilter, setChannelFilter] = useState<string>("ALL");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchInquiries = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (userCountry) params.set("country", userCountry);
      if (statusFilter !== "ALL") params.set("status", statusFilter);

      const res = await fetch(`/api/regional/consultations?${params.toString()}`);
      if (res.ok) {
        const json = await res.json();
        setInquiries(json.data || []);
      }
    } catch (err) {
      console.error("Failed to fetch consultation inquiries:", err);
    } finally {
      setLoading(false);
    }
  }, [userCountry, statusFilter]);

  useEffect(() => {
    fetchInquiries();
  }, [fetchInquiries]);

  // Handle Quick Status & Notes Update
  const handleUpdateStatus = async (
    inquiry: ConsultationInquiryItem,
    newStatus: number,
    notes?: string
  ) => {
    setUpdatingId(inquiry.id);
    try {
      const res = await fetch(`/api/regional/consultations/${inquiry.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: newStatus,
          coordinatorNotes: notes !== undefined ? notes : inquiry.coordinatorNotes,
        }),
      });

      if (res.ok) {
        setInquiries((prev) =>
          prev.map((item) =>
            item.id === inquiry.id
              ? {
                  ...item,
                  status: newStatus,
                  coordinatorNotes:
                    notes !== undefined ? notes : item.coordinatorNotes,
                }
              : item
          )
        );
      }
    } catch (err) {
      console.error("Failed to update inquiry status:", err);
    } finally {
      setUpdatingId(null);
    }
  };

  // Filter inquiries by channel, status and search
  const filtered = inquiries.filter((inq) => {
    if (channelFilter !== "ALL" && inq.channel !== channelFilter) return false;
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    return (
      inq.patientName.toLowerCase().includes(term) ||
      inq.patientPhone.toLowerCase().includes(term) ||
      (inq.partnerName && inq.partnerName.toLowerCase().includes(term))
    );
  });

  // KPI Metrics calculated dynamically per CTA channel
  const totalLeads = inquiries.length;
  const phoneCount = inquiries.filter((i) => i.channel === "PHONE").length;
  const waCount = inquiries.filter((i) => i.channel === "WHATSAPP").length;
  const callbackCount = inquiries.filter((i) => i.channel === "CALLBACK_REQUEST").length;
  const pendingCount = inquiries.filter((i) => i.status === 0).length;
  const confirmedCount = inquiries.filter((i) => i.status === 2).length;

  return (
    <div className="w-full flex flex-col h-full">
      {/* Top Header Card */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-6 border-b border-slate-100">
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-800 border border-purple-200/80 whitespace-nowrap">
              {userCountry === "India" ? <IndiaFlag className="w-3.5 h-2.5" /> : <NigeriaFlag className="w-3.5 h-2.5" />}
              {userCountry} Lead Queue
            </span>
            <span className="text-[11px] font-semibold text-slate-400">• Priority Triage</span>
          </div>
          <h2 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">
            Patient Consultation & Action Leads
          </h2>
          <p className="text-xs text-slate-500 font-medium mt-1 max-w-2xl">
            Every patient interaction across Phone, WhatsApp, and Consultation Callback forms is recorded separately for prioritized triage.
          </p>
        </div>

        {/* Status Counter Chips */}
        <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
          <span className="px-3.5 py-1.5 rounded-2xl bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
            {pendingCount} Pending Follow-up
          </span>
          <span className="px-3.5 py-1.5 rounded-2xl bg-purple-50 text-purple-800 border border-purple-200 text-xs font-bold whitespace-nowrap">
            {confirmedCount} Confirmed
          </span>
        </div>
      </div>

      {/* KPI Cards: Separate Tracking for Each CTA Channel */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {/* Total Captured */}
        <div
          onClick={() => setChannelFilter("ALL")}
          className={`cursor-pointer rounded-2xl p-4 border transition-all ${
            channelFilter === "ALL"
              ? "bg-slate-900 text-white border-slate-900 shadow-md shadow-slate-300/40"
              : "bg-[#F8F9FD] text-slate-900 border-slate-200/60 hover:bg-slate-100/70"
          }`}
        >
          <p
            className={`text-[11px] font-bold uppercase tracking-wider ${
              channelFilter === "ALL" ? "text-slate-400" : "text-slate-400"
            }`}
          >
            All Action Leads
          </p>
          <p className="text-2xl font-black mt-1">{totalLeads}</p>
        </div>

        {/* 1. Direct Calls */}
        <div
          onClick={() => setChannelFilter("PHONE")}
          className={`cursor-pointer rounded-2xl p-4 border transition-all ${
            channelFilter === "PHONE"
              ? "bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-200"
              : "bg-[#EFF6FF] text-blue-900 border-blue-150 hover:bg-blue-100/80"
          }`}
        >
          <p
            className={`text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 ${
              channelFilter === "PHONE" ? "text-blue-100" : "text-blue-700"
            }`}
          >
            <PhoneCall size={12} /> Direct Calls
          </p>
          <p className="text-2xl font-black mt-1">{phoneCount}</p>
        </div>

        {/* 2. WhatsApp Chats */}
        <div
          onClick={() => setChannelFilter("WHATSAPP")}
          className={`cursor-pointer rounded-2xl p-4 border transition-all ${
            channelFilter === "WHATSAPP"
              ? "bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-200"
              : "bg-[#E8F8F0] text-emerald-900 border-emerald-150 hover:bg-emerald-100/80"
          }`}
        >
          <p
            className={`text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 ${
              channelFilter === "WHATSAPP" ? "text-emerald-100" : "text-emerald-700"
            }`}
          >
            <MessageCircle size={12} /> WhatsApp Chats
          </p>
          <p className="text-2xl font-black mt-1">{waCount}</p>
        </div>

        {/* 3. Callback Forms */}
        <div
          onClick={() => setChannelFilter("CALLBACK_REQUEST")}
          className={`cursor-pointer rounded-2xl p-4 border transition-all ${
            channelFilter === "CALLBACK_REQUEST"
              ? "bg-purple-600 text-white border-purple-600 shadow-md shadow-purple-200"
              : "bg-[#FAF5FF] text-purple-900 border-purple-150 hover:bg-purple-100/80"
          }`}
        >
          <p
            className={`text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 ${
              channelFilter === "CALLBACK_REQUEST" ? "text-purple-100" : "text-purple-700"
            }`}
          >
            <CalendarDays size={12} /> Callback Requests
          </p>
          <p className="text-2xl font-black mt-1">{callbackCount}</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        {/* Status Stepper Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-2xl">
          <button
            onClick={() => setStatusFilter("ALL")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
              statusFilter === "ALL"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-500 hover:text-slate-900"
            }`}
          >
            All Statuses
          </button>
          <button
            onClick={() => setStatusFilter("0")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
              statusFilter === "0"
                ? "bg-white text-amber-800 shadow-xs"
                : "text-slate-500 hover:text-slate-900"
            }`}
          >
            Pending ({pendingCount})
          </button>
          <button
            onClick={() => setStatusFilter("1")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
              statusFilter === "1"
                ? "bg-white text-blue-800 shadow-xs"
                : "text-slate-500 hover:text-slate-900"
            }`}
          >
            In Triage
          </button>
          <button
            onClick={() => setStatusFilter("2")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
              statusFilter === "2"
                ? "bg-white text-purple-800 shadow-xs"
                : "text-slate-500 hover:text-slate-900"
            }`}
          >
            Confirmed ({confirmedCount})
          </button>
        </div>

        {/* Patient / Partner Search Input */}
        <div className="relative w-full sm:w-72">
          <Search
            size={14}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            placeholder="Search patient, phone, hospital..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-2xl bg-white border border-slate-200 text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-slate-900 shadow-xs"
          />
        </div>
      </div>

      {/* Leads Feed Stream */}
      <div className="flex-1 overflow-y-auto space-y-3.5 pr-1 scrollbar-hide">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center text-slate-400 gap-3">
            <div className="w-8 h-8 border-3 border-slate-900 border-t-transparent rounded-full animate-spin" />
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Loading consultation leads...
            </p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center bg-slate-50 rounded-3xl border border-dashed border-slate-200 p-8">
            <HeartHandshake size={36} className="mx-auto text-slate-300 mb-3" />
            <h4 className="text-sm font-bold text-slate-700">No leads found in this view</h4>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              {channelFilter !== "ALL"
                ? `No patient leads captured for channel: ${channelFilter}. Try viewing All Channels.`
                : "Patient phone calls, WhatsApp inquiries, and consultation requests will appear here automatically."}
            </p>
            {channelFilter !== "ALL" && (
              <button
                onClick={() => setChannelFilter("ALL")}
                className="mt-3 px-4 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold"
              >
                Show All Channels
              </button>
            )}
          </div>
        ) : (
          filtered.map((inq) => {
            const statusMeta = STATUS_CONFIG[inq.status] || STATUS_CONFIG[0];
            const isPhone = inq.channel === "PHONE";
            const isWa = inq.channel === "WHATSAPP";
            const isCallback = inq.channel === "CALLBACK_REQUEST";

            return (
              <div
                key={inq.id}
                className="bg-white rounded-[26px] border border-slate-200/80 shadow-[0_2px_12px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_20px_rgba(0,0,0,0.06)] transition-all p-5 md:p-6 flex flex-col justify-between"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  {/* Left: Patient Avatar & Detailed Meta */}
                  <div className="flex items-start gap-4">
                    {/* Channel-Specific Icon Avatar */}
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                        isPhone
                          ? "bg-blue-50 text-blue-600 border border-blue-150"
                          : isWa
                          ? "bg-emerald-50 text-emerald-600 border border-emerald-150"
                          : "bg-purple-50 text-purple-600 border border-purple-150"
                      }`}
                    >
                      {isPhone && <PhoneCall size={22} />}
                      {isWa && <MessageCircle size={22} />}
                      {isCallback && <CalendarDays size={22} />}
                    </div>

                    <div>
                      {/* Top Badges: Channel & Status & Time */}
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        {/* Channel Pill */}
                        <span
                          className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-md flex items-center gap-1 ${
                            isCallback
                              ? "bg-purple-50 text-purple-800 border border-purple-200"
                              : isWa
                              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                              : "bg-blue-50 text-blue-800 border border-blue-200"
                          }`}
                        >
                          {isCallback && "📅 Consultation Form"}
                          {isWa && "💬 WhatsApp Inquiry"}
                          {isPhone && "📞 Direct Phone Call"}
                        </span>

                        {/* Status Pill */}
                        <span
                          className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border ${statusMeta.bg} ${statusMeta.text} ${statusMeta.border}`}
                        >
                          {statusMeta.label}
                        </span>

                        <span className="text-[11px] font-medium text-slate-400 flex items-center gap-1">
                          <Clock size={11} />
                          {formatTime(inq.createdAt)}
                        </span>
                      </div>

                      {/* Patient Name */}
                      <h4 className="text-base font-black text-slate-900 leading-snug">
                        {inq.patientName}
                      </h4>

                      {/* Phone Number & Target Partner Facility */}
                      <div className="flex flex-wrap items-center gap-2.5 mt-1 text-xs font-medium">
                        <span className="font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded-lg">
                          {inq.patientPhone}
                        </span>
                        <span className="text-slate-300">•</span>
                        <span className="flex items-center gap-1 text-slate-700 font-bold">
                          <Building2 size={12} className="text-slate-400" />
                          Target: {inq.partnerName || "Regional Hospital"}
                        </span>

                        {inq.preferredDate && (
                          <>
                            <span className="text-slate-300">•</span>
                            <span className="text-purple-700 font-bold bg-purple-50 border border-purple-150 px-2 py-0.5 rounded-md">
                              Preferred Slot: {inq.preferredDate}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right: Quick Coordinator Actions */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                    <a
                      href={`tel:${inq.patientPhone.replace(/\s+/g, "")}`}
                      onClick={() => {
                        if (inq.status === 0) handleUpdateStatus(inq, 1);
                      }}
                      className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 font-bold text-xs transition-colors shadow-2xs"
                    >
                      <Phone size={13} /> Call Patient
                    </a>

                    <a
                      href={`https://wa.me/${inq.patientPhone.replace(/[^0-9]/g, "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => {
                        if (inq.status === 0) handleUpdateStatus(inq, 1);
                      }}
                      className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-bold text-xs transition-colors shadow-2xs"
                    >
                      <MessageCircle size={13} /> WhatsApp
                    </a>

                    {/* Status Dropdown */}
                    <div className="flex items-center gap-1">
                      <select
                        value={inq.status}
                        disabled={updatingId === inq.id}
                        onChange={(e) =>
                          handleUpdateStatus(inq, parseInt(e.target.value))
                        }
                        className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold border border-slate-200 focus:outline-hidden cursor-pointer"
                      >
                        <option value="0">Pending Follow-up</option>
                        <option value="1">In Triage / Contacted</option>
                        <option value="2">Appointment Confirmed</option>
                        <option value="3">Care Completed</option>
                        <option value="4">Cancelled</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Patient Note / Trigger Context */}
                {inq.patientNotes && (
                  <div className="mt-3.5 pt-3 border-t border-slate-100 text-xs text-slate-600 font-medium leading-relaxed">
                    <span className="font-bold text-slate-900">Interaction Details: </span>
                    {inq.patientNotes}
                  </div>
                )}

                {/* Coordinator Follow-up Note */}
                {inq.coordinatorNotes && (
                  <div className="mt-2.5 p-3 bg-blue-50/70 border border-blue-100 rounded-xl text-xs text-blue-900 font-medium">
                    <span className="font-bold text-blue-950">Coordinator Triage Log: </span>
                    {inq.coordinatorNotes}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
