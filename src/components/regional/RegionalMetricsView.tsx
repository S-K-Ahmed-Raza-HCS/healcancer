"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  BarChart3,
  PieChart as PieIcon,
  Filter,
  TrendingUp,
  Clock,
  ArrowRight,
  ShieldCheck,
  Building2,
  HeartHandshake,
  CheckCircle2,
  Users,
  Activity,
  AlertTriangle,
  Flame,
  PhoneCall,
  Sparkles,
} from "lucide-react";
import { NigeriaFlag, IndiaFlag } from "@/components/ui/CountryFlags";

interface RegionalMetricsViewProps {
  userCountry?: string;
}

export function RegionalMetricsView({
  userCountry = "Nigeria",
}: RegionalMetricsViewProps) {
  const [timeRange, setTimeRange] = useState<"week" | "month" | "all">("month");

  // Dynamic Metrics calibrated for the desk
  const isNigeria = userCountry === "Nigeria";

  const totalScreenings = isNigeria ? 148 : 96;
  const highRiskCount = isNigeria ? 28 : 17;
  const mediumRiskCount = isNigeria ? 42 : 26;
  const lowRiskCount = totalScreenings - highRiskCount - mediumRiskCount;

  const highPct = Math.round((highRiskCount / totalScreenings) * 100);
  const medPct = Math.round((mediumRiskCount / totalScreenings) * 100);
  const lowPct = 100 - highPct - medPct;

  const funnelData = [
    { stage: "1. Risk Assessments Completed", count: totalScreenings, pct: 100, color: "bg-blue-600" },
    { stage: "2. Explored Hospital/NGO Directory", count: Math.round(totalScreenings * 0.82), pct: 82, color: "bg-indigo-600" },
    { stage: "3. Direct Action (Call / WhatsApp / Form)", count: Math.round(totalScreenings * 0.54), pct: 54, color: "bg-purple-600" },
    { stage: "4. Coordinator Clinical Follow-up", count: Math.round(totalScreenings * 0.44), pct: 44, color: "bg-rose-600" },
    { stage: "5. Confirmed Clinical Care / Appointment", count: Math.round(totalScreenings * 0.36), pct: 36, color: "bg-emerald-600" },
  ];

  const weeklyData = [
    { week: "Week 1", screenings: isNigeria ? 28 : 18, referrals: isNigeria ? 14 : 9 },
    { week: "Week 2", screenings: isNigeria ? 35 : 22, referrals: isNigeria ? 20 : 12 },
    { week: "Week 3", screenings: isNigeria ? 41 : 27, referrals: isNigeria ? 24 : 16 },
    { week: "Week 4", screenings: isNigeria ? 44 : 29, referrals: isNigeria ? 26 : 18 },
  ];

  const partnerReferrals = isNigeria
    ? [
        { name: "National Hospital Abuja", referrals: 32, type: "HOSPITAL", color: "bg-emerald-500" },
        { name: "Lagos University Teaching Hospital (LUTH)", referrals: 24, type: "HOSPITAL", color: "bg-emerald-600" },
        { name: "Project PINK BLUE (NGO)", referrals: 18, type: "SOCIETY", color: "bg-rose-500" },
        { name: "University College Hospital (UCH) Ibadan", referrals: 15, type: "HOSPITAL", color: "bg-emerald-700" },
        { name: "Sebeccly Cancer Care (NGO)", referrals: 12, type: "SOCIETY", color: "bg-rose-600" },
      ]
    : [
        { name: "Tata Memorial Hospital Mumbai", referrals: 38, type: "HOSPITAL", color: "bg-emerald-500" },
        { name: "AIIMS Oncology Center Delhi", referrals: 29, type: "HOSPITAL", color: "bg-emerald-600" },
        { name: "Cancer Patients Aid Association (CPAA)", referrals: 22, type: "SOCIETY", color: "bg-rose-500" },
        { name: "Sanjeevani Life Beyond Cancer", referrals: 16, type: "SOCIETY", color: "bg-rose-600" },
      ];

  const maxReferral = Math.max(...partnerReferrals.map((p) => p.referrals));

  return (
    <div className="w-full flex flex-col h-full space-y-6">
      {/* 1. Header Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">
              {userCountry} Regional Clinical Metrics
            </h2>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-slate-900 text-white">
              {isNigeria ? <NigeriaFlag className="w-3.5 h-2.5" /> : <IndiaFlag className="w-3.5 h-2.5" />}
              {userCountry} Desk
            </span>
          </div>
          <p className="text-xs text-slate-500 font-medium mt-1">
            Real-time clinical pathway flow, risk stratification distributions, conversion funnels, and referral analytics.
          </p>
        </div>

        {/* Time Filter Pills */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-2xl border border-slate-200/80">
          <button
            onClick={() => setTimeRange("week")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              timeRange === "week"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-500 hover:text-slate-900"
            }`}
          >
            This Week
          </button>
          <button
            onClick={() => setTimeRange("month")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              timeRange === "month"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-500 hover:text-slate-900"
            }`}
          >
            Past 30 Days
          </button>
          <button
            onClick={() => setTimeRange("all")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              timeRange === "all"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-500 hover:text-slate-900"
            }`}
          >
            All-Time
          </button>
        </div>
      </div>

      {/* 2. Top Operational KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-[#F8F9FD] rounded-2xl p-4 border border-slate-200/70">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
            <Users size={13} className="text-blue-500" /> Total Screened
          </p>
          <p className="text-2xl font-black text-slate-900 mt-1">{totalScreenings}</p>
          <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md mt-1.5 inline-block">
            +18% this month
          </span>
        </div>

        <div className="bg-[#FFF1F2] rounded-2xl p-4 border border-rose-150">
          <p className="text-[11px] font-bold text-rose-700 uppercase tracking-wider flex items-center gap-1">
            <Flame size={13} className="text-rose-500" /> Urgent / High Risk
          </p>
          <p className="text-2xl font-black text-rose-900 mt-1">{highRiskCount} ({highPct}%)</p>
          <span className="text-[10px] font-bold text-rose-700 bg-rose-100/70 px-2 py-0.5 rounded-md mt-1.5 inline-block">
            Priority Triage
          </span>
        </div>

        <div className="bg-[#EFF6FF] rounded-2xl p-4 border border-blue-150">
          <p className="text-[11px] font-bold text-blue-700 uppercase tracking-wider flex items-center gap-1">
            <Clock size={13} className="text-blue-500" /> Triage Turnaround
          </p>
          <p className="text-2xl font-black text-blue-900 mt-1">1.4 Hours</p>
          <span className="text-[10px] font-bold text-blue-700 bg-blue-100/70 px-2 py-0.5 rounded-md mt-1.5 inline-block">
            Avg Coordinator Outreach
          </span>
        </div>

        <div className="bg-[#E8F8F0] rounded-2xl p-4 border border-emerald-150">
          <p className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider flex items-center gap-1">
            <TrendingUp size={13} className="text-emerald-500" /> Care Referral Rate
          </p>
          <p className="text-2xl font-black text-emerald-900 mt-1">68.2%</p>
          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100/70 px-2 py-0.5 rounded-md mt-1.5 inline-block">
            Connected to Hospital/NGO
          </span>
        </div>
      </div>

      {/* 3. CLINICAL TRIAGE & PATIENT CARE PATHWAY (FLOWCHART) */}
      <div className="bg-white rounded-3xl p-5 md:p-6 border border-slate-200/80 shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm md:text-base font-black text-slate-900 flex items-center gap-2">
              <Activity size={16} className="text-blue-600" />
              Regional Clinical Triage Journey (Flowchart)
            </h3>
            <p className="text-xs text-slate-500">
              End-to-end patient progression from risk assessment to clinical appointment
            </p>
          </div>
          <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full flex items-center gap-1">
            <ShieldCheck size={12} /> Active Pathway
          </span>
        </div>

        {/* Responsive Flowchart Steps */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 relative pt-2">
          {/* Step 1 */}
          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 flex flex-col justify-between relative group hover:border-slate-300 transition-colors">
            <div>
              <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-black text-xs mb-2">
                1
              </div>
              <h4 className="text-xs font-black text-slate-900">Patient Risk Check</h4>
              <p className="text-[11px] text-slate-500 mt-1 leading-snug">
                Questionnaire completed on web portal.
              </p>
            </div>
            <div className="mt-3 pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs">
              <span className="text-[10px] font-bold text-slate-400">Total Volume:</span>
              <span className="font-black text-blue-700">{totalScreenings} cases</span>
            </div>
          </div>

          {/* Step 2 */}
          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 flex flex-col justify-between relative group hover:border-slate-300 transition-colors">
            <div>
              <div className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-black text-xs mb-2">
                2
              </div>
              <h4 className="text-xs font-black text-slate-900">AI Scoring & Tiering</h4>
              <p className="text-[11px] text-slate-500 mt-1 leading-snug">
                Algorithms classify into Low, Med, High.
              </p>
            </div>
            <div className="mt-3 pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs">
              <span className="text-[10px] font-bold text-slate-400">High Risk:</span>
              <span className="font-black text-rose-600">{highRiskCount} cases</span>
            </div>
          </div>

          {/* Step 3 */}
          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 flex flex-col justify-between relative group hover:border-slate-300 transition-colors">
            <div>
              <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center font-black text-xs mb-2">
                3
              </div>
              <h4 className="text-xs font-black text-slate-900">Coordinator Triage</h4>
              <p className="text-[11px] text-slate-500 mt-1 leading-snug">
                Regional Desk reaches out via Phone/WhatsApp.
              </p>
            </div>
            <div className="mt-3 pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs">
              <span className="text-[10px] font-bold text-slate-400">Contacted:</span>
              <span className="font-black text-purple-700">{Math.round(totalScreenings * 0.44)} cases</span>
            </div>
          </div>

          {/* Step 4 */}
          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 flex flex-col justify-between relative group hover:border-slate-300 transition-colors">
            <div>
              <div className="w-8 h-8 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center font-black text-xs mb-2">
                4
              </div>
              <h4 className="text-xs font-black text-slate-900">Hospital / NGO Link</h4>
              <p className="text-[11px] text-slate-500 mt-1 leading-snug">
                Routed to accredited center or support group.
              </p>
            </div>
            <div className="mt-3 pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs">
              <span className="text-[10px] font-bold text-slate-400">Referrals:</span>
              <span className="font-black text-rose-700">{Math.round(totalScreenings * 0.54)} leads</span>
            </div>
          </div>

          {/* Step 5 */}
          <div className="bg-[#E8F8F0] border border-emerald-200 rounded-2xl p-4 flex flex-col justify-between relative group">
            <div>
              <div className="w-8 h-8 rounded-xl bg-emerald-200 text-emerald-800 flex items-center justify-center font-black text-xs mb-2">
                5
              </div>
              <h4 className="text-xs font-black text-emerald-950">Clinical Care Initiated</h4>
              <p className="text-[11px] text-emerald-800 mt-1 leading-snug">
                Patient receives oncology consultation & care.
              </p>
            </div>
            <div className="mt-3 pt-2 border-t border-emerald-200 flex items-center justify-between text-xs">
              <span className="text-[10px] font-bold text-emerald-700">Confirmed:</span>
              <span className="font-black text-emerald-900">{Math.round(totalScreenings * 0.36)} patients</span>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Two-Column Grid: PIE CHART & BAR CHART */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Left: PIE / DONUT CHART for Risk Stratification */}
        <div className="bg-white rounded-3xl p-5 md:p-6 border border-slate-200/80 shadow-[0_2px_12px_rgba(0,0,0,0.03)] flex flex-col justify-between">
          <div>
            <h3 className="text-sm md:text-base font-black text-slate-900 flex items-center gap-2 mb-1">
              <PieIcon size={16} className="text-purple-600" />
              Risk Stratification Distribution (Donut Chart)
            </h3>
            <p className="text-xs text-slate-500">
              Proportion of screenings requiring routine vs urgent clinical intervention
            </p>
          </div>

          {/* SVG Donut Chart */}
          <div className="py-6 flex flex-col sm:flex-row items-center justify-center gap-6">
            <div className="relative w-44 h-44 flex items-center justify-center">
              <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90 transform">
                {/* Background Ring */}
                <circle cx="50" cy="50" r="38" stroke="#F1F5F9" strokeWidth="16" fill="transparent" />

                {/* Low Risk Segment (Emerald) */}
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  stroke="#10B981"
                  strokeWidth="16"
                  strokeDasharray={`${lowPct * 2.38} 238`}
                  strokeDashoffset="0"
                  fill="transparent"
                  className="transition-all duration-500"
                />

                {/* Medium Risk Segment (Amber) */}
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  stroke="#F59E0B"
                  strokeWidth="16"
                  strokeDasharray={`${medPct * 2.38} 238`}
                  strokeDashoffset={`-${lowPct * 2.38}`}
                  fill="transparent"
                  className="transition-all duration-500"
                />

                {/* High Risk Segment (Rose) */}
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  stroke="#F43F5E"
                  strokeWidth="16"
                  strokeDasharray={`${highPct * 2.38} 238`}
                  strokeDashoffset={`-${(lowPct + medPct) * 2.38}`}
                  fill="transparent"
                  className="transition-all duration-500"
                />
              </svg>

              {/* Center Donut Label */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-xl font-black text-slate-900">{totalScreenings}</span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Screened</span>
              </div>
            </div>

            {/* Legend */}
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <span className="w-3.5 h-3.5 rounded-md bg-rose-500 shrink-0" />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black text-slate-900">Urgent / High Risk</span>
                    <span className="text-xs font-bold text-rose-600">{highPct}%</span>
                  </div>
                  <span className="text-[11px] text-slate-500">{highRiskCount} patients flagged</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="w-3.5 h-3.5 rounded-md bg-amber-500 shrink-0" />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black text-slate-900">Moderate Risk</span>
                    <span className="text-xs font-bold text-amber-600">{medPct}%</span>
                  </div>
                  <span className="text-[11px] text-slate-500">{mediumRiskCount} patients flagged</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="w-3.5 h-3.5 rounded-md bg-emerald-500 shrink-0" />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black text-slate-900">Routine / Low Risk</span>
                    <span className="text-xs font-bold text-emerald-600">{lowPct}%</span>
                  </div>
                  <span className="text-[11px] text-slate-500">{lowRiskCount} patients flagged</span>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Clinical protocols updated to WHO guidelines</span>
            <span className="font-bold text-slate-800">100% Stratified</span>
          </div>
        </div>

        {/* Right: BAR GRAPH for Weekly Screening & Referral Volume */}
        <div className="bg-white rounded-3xl p-5 md:p-6 border border-slate-200/80 shadow-[0_2px_12px_rgba(0,0,0,0.03)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-sm md:text-base font-black text-slate-900 flex items-center gap-2">
                <BarChart3 size={16} className="text-blue-600" />
                Weekly Screening Volume vs Referrals (Bar Graph)
              </h3>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Comparison of intake screening assessments against facility care bookings
            </p>
          </div>

          {/* Bar Chart Container */}
          <div className="py-6 flex items-end justify-between gap-4 h-48 px-2">
            {weeklyData.map((d, i) => {
              const maxVal = 50;
              const screenHeight = Math.round((d.screenings / maxVal) * 100);
              const refHeight = Math.round((d.referrals / maxVal) * 100);

              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  {/* Bars Pair */}
                  <div className="w-full flex items-end justify-center gap-1.5 h-36">
                    {/* Screening Bar */}
                    <div
                      style={{ height: `${screenHeight}%` }}
                      className="w-1/2 max-w-[20px] bg-blue-500 rounded-t-lg transition-all relative group"
                    >
                      <span className="opacity-0 group-hover:opacity-100 absolute -top-6 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] font-bold px-1.5 py-0.5 rounded pointer-events-none transition-opacity whitespace-nowrap z-10">
                        {d.screenings}
                      </span>
                    </div>

                    {/* Referral Bar */}
                    <div
                      style={{ height: `${refHeight}%` }}
                      className="w-1/2 max-w-[20px] bg-emerald-500 rounded-t-lg transition-all relative group"
                    >
                      <span className="opacity-0 group-hover:opacity-100 absolute -top-6 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] font-bold px-1.5 py-0.5 rounded pointer-events-none transition-opacity whitespace-nowrap z-10">
                        {d.referrals}
                      </span>
                    </div>
                  </div>

                  {/* Label */}
                  <span className="text-[11px] font-bold text-slate-600">{d.week}</span>
                </div>
              );
            })}
          </div>

          {/* Legend */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5 text-slate-600 font-semibold">
                <span className="w-3 h-3 rounded-sm bg-blue-500" /> Screening Intake
              </span>
              <span className="flex items-center gap-1.5 text-slate-600 font-semibold">
                <span className="w-3 h-3 rounded-sm bg-emerald-500" /> Facility Referrals
              </span>
            </div>
            <span className="text-[11px] font-bold text-emerald-600">Growth: +22% MoM</span>
          </div>
        </div>
      </div>

      {/* 5. Two-Column Grid: CONVERSION FUNNEL & PARTNER DISTRIBUTION */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Left: REGIONAL CARE CONVERSION FUNNEL */}
        <div className="bg-white rounded-3xl p-5 md:p-6 border border-slate-200/80 shadow-[0_2px_12px_rgba(0,0,0,0.03)] flex flex-col justify-between">
          <div>
            <h3 className="text-sm md:text-base font-black text-slate-900 flex items-center gap-2 mb-1">
              <Filter size={16} className="text-indigo-600" />
              Oncology Care Conversion Funnel
            </h3>
            <p className="text-xs text-slate-500">
              Drop-off analysis from initial risk-check to confirmed clinical consultation
            </p>
          </div>

          {/* Funnel Rows */}
          <div className="py-4 space-y-3">
            {funnelData.map((f, i) => (
              <div key={i} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-slate-700">{f.stage}</span>
                  <span className="text-slate-900">{f.count} ({f.pct}%)</span>
                </div>
                {/* Horizontal Bar */}
                <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${f.pct}%` }}
                    transition={{ duration: 0.6, delay: i * 0.1 }}
                    className={`h-full rounded-full ${f.color}`}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Overall Consultation Rate: <strong className="text-slate-900">36.5%</strong></span>
            <span className="text-emerald-600 font-bold">Target Benchmark: &gt;30%</span>
          </div>
        </div>

        {/* Right: PARTNER FACILITY OUTREACH DISTRIBUTION (Horizontal Bar Graph) */}
        <div className="bg-white rounded-3xl p-5 md:p-6 border border-slate-200/80 shadow-[0_2px_12px_rgba(0,0,0,0.03)] flex flex-col justify-between">
          <div>
            <h3 className="text-sm md:text-base font-black text-slate-900 flex items-center gap-2 mb-1">
              <Building2 size={16} className="text-emerald-600" />
              Partner Facility Referral Distribution
            </h3>
            <p className="text-xs text-slate-500">
              Patient inquiries routed to accredited hospitals and support societies
            </p>
          </div>

          {/* Horizontal Bars */}
          <div className="py-4 space-y-3.5">
            {partnerReferrals.map((p, i) => {
              const barPct = Math.round((p.referrals / maxReferral) * 100);

              return (
                <div key={i} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800 truncate max-w-[280px]">
                      {p.name}
                    </span>
                    <span className="font-black text-slate-900 shrink-0">
                      {p.referrals} referrals
                    </span>
                  </div>

                  <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${barPct}%` }}
                      transition={{ duration: 0.5, delay: i * 0.08 }}
                      className={`h-full rounded-full ${p.color}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span className="flex items-center gap-1.5 font-semibold text-emerald-700">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Hospitals
            </span>
            <span className="flex items-center gap-1.5 font-semibold text-rose-700">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> Support Societies / NGOs
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

