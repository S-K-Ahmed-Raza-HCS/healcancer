"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { RegionalSidebarNav } from "@/components/regional/RegionalSidebarNav";
import { RequirementSelectionGrid } from "@/components/regional/RequirementSelectionGrid";
import { RegionalTriageOverview } from "@/components/regional/RegionalTriageOverview";
import { PatientRiskFeed, RiskAssessmentItem } from "@/components/regional/PatientRiskFeed";
import { PatientDetailsDrawer } from "@/components/regional/PatientDetailsDrawer";
import { RegionalPartnerManager } from "@/components/regional/RegionalPartnerManager";
import { ConsultationLeadsFeed } from "@/components/regional/ConsultationLeadsFeed";
import { RegionalMetricsView } from "@/components/regional/RegionalMetricsView";
import { OutreachLinkBuilderModal } from "@/components/regional/OutreachLinkBuilderModal";
import { NIGERIA_STATES, getNigeriaLgasForState } from "@/lib/locations/nigeria";
import { INDIA_STATES_AND_UTS } from "@/lib/locations/india";
import { Download, Link2, MapPin, Tag, X } from "lucide-react";

interface StatsData {
  totalAssessments: number;
  totalNigeria: number;
  totalIndia: number;
  urgentHighPending: number;
  contactedCount: number;
  escalatedCount: number;
  followUpScheduled: number;
}

export default function RegionalDashboardPage() {
  const [activeNavTab, setActiveNavTab] = useState<string>("dashboard");
  const [selectedRequirement, setSelectedRequirement] = useState<string>("Nigeria");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [stateFilter, setStateFilter] = useState<string>("");
  const [lgaFilter, setLgaFilter] = useState<string>("");
  const [programFilter, setProgramFilter] = useState<string>("");
  const [showLinkBuilder, setShowLinkBuilder] = useState<boolean>(false);
  const [assessments, setAssessments] = useState<RiskAssessmentItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedAssessment, setSelectedAssessment] = useState<RiskAssessmentItem | null>(null);

  const [currentUser, setCurrentUser] = useState<{
    name: string;
    email: string;
    role: string;
    country?: string;
    qualification?: string;
    experience?: number;
    imageUrl?: string;
  }>({
    name: "Dr. Amara Okafor",
    email: "coordinator.nigeria@healcancer.org",
    role: "FOREIGN_ADMIN",
    country: "Nigeria",
    qualification: "MD, MBBS - Regional Clinical Oncology Lead",
    experience: 12,
  });

  const [stats, setStats] = useState<StatsData>({
    totalAssessments: 0,
    totalNigeria: 0,
    totalIndia: 0,
    urgentHighPending: 0,
    contactedCount: 0,
    escalatedCount: 0,
    followUpScheduled: 0,
  });

  // Fetch User Info
  useEffect(() => {
    async function fetchMe() {
      try {
        const res = await fetch("/api/v1/auth/me");
        if (res.ok) {
          const data = await res.json();
          const fullName =
            [data.firstName, data.lastName].filter(Boolean).join(" ") ||
            data.name ||
            "Regional Coordinator";
          const userCountry = data.country || undefined;
          setCurrentUser({
            name: fullName,
            email: data.email || "",
            role: data.role || "FOREIGN_ADMIN",
            country: userCountry,
            qualification: data.qualification || "MD, MBBS - Regional Clinical Oncology Lead",
            experience: data.experience || 12,
            imageUrl: data.imageUrl || undefined,
          });
          if (data.role === "FOREIGN_ADMIN" && userCountry) {
            setSelectedRequirement(userCountry);
          }
        }
      } catch (err) {
        console.error("Failed to fetch user session:", err);
      }
    }
    fetchMe();
  }, []);

  // Fetch Stats
  const fetchStats = useCallback(async () => {
    try {
      const countryQuery = currentUser.country ? `?country=${encodeURIComponent(currentUser.country)}` : "";
      const res = await fetch(`/api/regional/stats${countryQuery}`);
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (err) {
      console.error("Failed to fetch regional stats:", err);
    }
  }, [currentUser.country]);

  const buildActiveFilterParams = useCallback(() => {
    let countryParam = currentUser.country || "";
    if (!countryParam) {
      if (selectedRequirement === "Nigeria") {
        countryParam = "Nigeria";
      } else if (selectedRequirement === "India") {
        countryParam = "India";
      } else if (selectedRequirement === "ALL") {
        countryParam = "ALL";
      }
    }

    let statusParam = "";
    let bucketParam = "";

    if (selectedRequirement === "HIGH") {
      bucketParam = "HIGH";
    } else if (selectedRequirement === "PENDING") {
      statusParam = "0";
    } else if (selectedRequirement === "COMPLETED") {
      statusParam = "3";
    }

    const params = new URLSearchParams();
    if (countryParam) params.set("country", countryParam);
    if (stateFilter) params.set("state", stateFilter);
    if (lgaFilter) params.set("lga", lgaFilter);
    if (programFilter.trim()) params.set("program", programFilter.trim());
    if (statusParam) params.set("status", statusParam);
    if (bucketParam) params.set("bucket", bucketParam);
    if (searchTerm) params.set("search", searchTerm);
    return params;
  }, [selectedRequirement, searchTerm, stateFilter, lgaFilter, programFilter, currentUser.country]);

  // Fetch Assessments based on selected filter and search
  const fetchAssessments = useCallback(async () => {
    setLoading(true);
    try {
      const params = buildActiveFilterParams();
      params.set("limit", "50");

      const res = await fetch(`/api/regional/risk-assessments?${params.toString()}`);
      if (res.ok) {
        const json = await res.json();
        setAssessments(json.data || []);
      }
    } catch (err) {
      console.error("Failed to fetch regional assessments:", err);
    } finally {
      setLoading(false);
    }
  }, [buildActiveFilterParams]);

  const handleExportCsv = () => {
    const params = buildActiveFilterParams();
    window.open(`/api/regional/export?${params.toString()}`, "_blank");
  };

  const activeDeskCountry = currentUser.country || (selectedRequirement === "India" ? "India" : "Nigeria");
  const isNigeriaDesk = activeDeskCountry !== "India";
  const availableStateOptions = isNigeriaDesk ? NIGERIA_STATES : INDIA_STATES_AND_UTS;
  const availableLgaOptions = isNigeriaDesk && stateFilter ? getNigeriaLgasForState(stateFilter) : [];

  useEffect(() => {
    fetchStats();
    fetchAssessments();
  }, [fetchStats, fetchAssessments]);

  // Handle Quick Status Update from card or drawer
  const handleUpdateStatus = async (id: string, newStatus: number, notes?: string) => {
    // Optimistic UI update
    setAssessments((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, status: newStatus, contactNotes: notes !== undefined ? notes : item.contactNotes }
          : item
      )
    );

    if (selectedAssessment && selectedAssessment.id === id) {
      setSelectedAssessment((prev) =>
        prev
          ? { ...prev, status: newStatus, contactNotes: notes !== undefined ? notes : prev.contactNotes }
          : null
      );
    }

    try {
      const res = await fetch(`/api/regional/risk-assessments/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: newStatus,
          contactNotes: notes,
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to persist status change");
      }

      // Refresh stats
      fetchStats();
    } catch (err) {
      console.error("Error updating status:", err);
      // Revert fetch on error
      fetchAssessments();
    }
  };

  return (
    <div className="flex w-full h-full overflow-hidden bg-[#F4F5F9] items-center">
      {/* 1. Left Floating Signature Rail (Detached Floating Island) */}
      <RegionalSidebarNav
        activeTab={activeNavTab}
        onTabChange={(tab) => {
          setActiveNavTab(tab);
          if (tab === "patients") setSelectedRequirement("ALL");
          if (tab === "calendar") setSelectedRequirement("PENDING");
          if (tab === "analytics") setSelectedRequirement("ANALYTICS");
          if (tab === "prescriptions") setSelectedRequirement("DOCTORS");
          if (tab === "partners") setSelectedRequirement("HOSPITALS");
          if (tab === "consultations") setSelectedRequirement("INQUIRIES");
          if (tab === "notifications") setSelectedRequirement("HIGH");
          if (tab === "dashboard") setSelectedRequirement(currentUser.country || "Nigeria");
        }}
        onQuickAction={() => setSelectedRequirement("HIGH")}
        userName={currentUser.name}
        userEmail={currentUser.email}
        userRole={
          currentUser.role === "FOREIGN_ADMIN"
            ? `${currentUser.country || (selectedRequirement === "India" ? "India" : "Nigeria")} Desk Coordinator`
            : currentUser.role
        }
        userCountry={currentUser.country}
        userImageUrl={currentUser.imageUrl}
        userQualification={currentUser.qualification}
        userExperience={currentUser.experience}
        activeDesk={currentUser.country || (selectedRequirement === "India" ? "India" : "Nigeria")}
        onSelectDesk={(desk) => {
          if (!currentUser.country) {
            setSelectedRequirement(desk);
          }
        }}
        onProfileUpdated={(updated) => {
          setCurrentUser((prev) => ({ ...prev, ...updated }));
        }}
      />

      {/* 2. Main Workspace Floating Rounded Container (Detached Island) */}
      <div className="my-3 mr-3 ml-2 md:my-4 md:mr-4 md:ml-3 h-[calc(100vh-1.5rem)] md:h-[calc(100vh-2rem)] flex-1 bg-white rounded-[32px] md:rounded-[36px] border border-slate-200/70 shadow-xl shadow-slate-200/50 flex overflow-hidden">
        {/* Column 1: "What do you need?" Squircle Grid */}
        <RequirementSelectionGrid
          selectedId={selectedRequirement}
          onSelect={(id) => {
            setSelectedRequirement(id);
            if (id === "HOSPITALS") {
              setActiveNavTab("partners");
            } else if (id === "INQUIRIES") {
              setActiveNavTab("consultations");
            } else if (id === "ANALYTICS") {
              setActiveNavTab("analytics");
            } else if (id === "PENDING") {
              setActiveNavTab("calendar");
            } else if (id === "HIGH") {
              setActiveNavTab("notifications");
            } else {
              // "COMPLETED" (Care Done), "Nigeria", "India", "ALL", "DOCTORS"
              setActiveNavTab("dashboard");
            }
          }}
          searchTerm={searchTerm}
          onSearchChange={(val) => setSearchTerm(val)}
          userCountry={currentUser.country}
          nigeriaCount={stats.totalNigeria}
          indiaCount={stats.totalIndia}
          urgentCount={stats.urgentHighPending}
        />

        {/* Column 2: Workspace & Dynamic View (Screening Feed | Partner Manager | Consultation Leads | Regional Metrics) */}
        <main className="flex-1 h-full overflow-y-auto p-6 md:p-8 bg-white flex flex-col justify-between scrollbar-hide">
          <div>
            {activeNavTab === "partners" ? (
              <RegionalPartnerManager
                userCountry={currentUser.country || "Nigeria"}
                userName={currentUser.name}
              />
            ) : activeNavTab === "consultations" ? (
              <ConsultationLeadsFeed
                userCountry={currentUser.country || "Nigeria"}
                userName={currentUser.name}
              />
            ) : activeNavTab === "analytics" ? (
              <RegionalMetricsView
                userCountry={currentUser.country || "Nigeria"}
              />
            ) : (
              <>
                {/* Top Triage & Specialist Overview */}
                <RegionalTriageOverview
                  totalAssessments={stats.totalAssessments}
                  nigeriaCount={stats.totalNigeria}
                  indiaCount={stats.totalIndia}
                  urgentPending={stats.urgentHighPending}
                  contactedCount={stats.contactedCount}
                  userCountry={currentUser.country}
                  userName={currentUser.name}
                  userRole={
                    currentUser.role === "FOREIGN_ADMIN"
                      ? `${currentUser.country || "Regional"} Desk Lead`
                      : currentUser.role
                  }
                  userImageUrl={currentUser.imageUrl}
                  userQualification={currentUser.qualification}
                  onFilterCountry={(c) => {
                    setSelectedRequirement(c);
                    setActiveNavTab("dashboard");
                  }}
                  onFilterBucket={(b) => {
                    setSelectedRequirement(b);
                    setActiveNavTab("dashboard");
                  }}
                />

                {/* State / LGA / Program Filter & Export Toolbar */}
                <div className="mb-5 bg-slate-50/90 border border-slate-200/80 rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-0">
                    {/* State Filter */}
                    <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl px-2.5 h-9">
                      <MapPin size={13} className="text-indigo-500 shrink-0" />
                      <select
                        value={stateFilter}
                        onChange={(e) => {
                          setStateFilter(e.target.value);
                          setLgaFilter("");
                        }}
                        aria-label="Filter by State"
                        className="bg-transparent text-xs font-semibold text-slate-800 focus:outline-none pr-1"
                      >
                        <option value="">All States ({availableStateOptions.length})</option>
                        {availableStateOptions.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Cascading LGA Filter */}
                    {isNigeriaDesk && (
                      <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl px-2.5 h-9">
                        <select
                          value={lgaFilter}
                          disabled={!stateFilter}
                          onChange={(e) => setLgaFilter(e.target.value)}
                          aria-label="Filter by LGA"
                          className="bg-transparent text-xs font-semibold text-slate-800 focus:outline-none pr-1 disabled:text-slate-400"
                        >
                          <option value="">
                            {stateFilter ? `All LGAs (${availableLgaOptions.length})` : "Select State for LGA"}
                          </option>
                          {availableLgaOptions.map((lga) => (
                            <option key={lga} value={lga}>
                              {lga}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    {/* Outreach Program Filter */}
                    <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl px-2.5 h-9">
                      <Tag size={13} className="text-purple-500 shrink-0" />
                      <input
                        type="text"
                        value={programFilter}
                        onChange={(e) => setProgramFilter(e.target.value)}
                        placeholder="Filter by Program..."
                        className="bg-transparent text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none w-32 sm:w-40"
                      />
                    </div>

                    {(stateFilter || lgaFilter || programFilter) && (
                      <button
                        type="button"
                        onClick={() => {
                          setStateFilter("");
                          setLgaFilter("");
                          setProgramFilter("");
                        }}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-600 hover:text-slate-900 px-2 py-1 rounded-lg hover:bg-slate-200/60"
                      >
                        <X size={12} />
                        Clear
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setShowLinkBuilder(true)}
                      className="h-9 px-3 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5 transition-colors shadow-2xs"
                    >
                      <Link2 size={13} className="text-blue-600" />
                      <span>Camp Link</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleExportCsv}
                      className="h-9 px-3 rounded-xl bg-[#161928] hover:bg-[#2B314C] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors shadow-2xs"
                    >
                      <Download size={13} />
                      <span>Export CSV</span>
                    </button>
                  </div>
                </div>

                {/* Bottom Patient Screening Feed */}
                <PatientRiskFeed
                  assessments={assessments}
                  loading={loading}
                  onSelectAssessment={(ra) => setSelectedAssessment(ra)}
                  onQuickStatusUpdate={(id, newStatus) => handleUpdateStatus(id, newStatus)}
                />
              </>
            )}
          </div>
        </main>
      </div>

      {/* 3. Sliding Clinical Examination Drawer */}
      <PatientDetailsDrawer
        assessment={selectedAssessment}
        onClose={() => setSelectedAssessment(null)}
        onUpdateStatus={handleUpdateStatus}
      />

      {/* 4. Outreach Camp Link / Program Generator Modal */}
      <OutreachLinkBuilderModal
        open={showLinkBuilder}
        onClose={() => setShowLinkBuilder(false)}
        defaultCountry={activeDeskCountry}
      />
    </div>
  );
}

