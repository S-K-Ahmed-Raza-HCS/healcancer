"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Phone,
  MessageCircle,
  Calendar,
  Building2,
  HeartHandshake,
  MapPin,
  Clock,
  ShieldCheck,
  Check,
  Search,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import { NigeriaFlag, IndiaFlag } from "@/components/ui/CountryFlags";

export interface RegionalFacility {
  id: string;
  name: string;
  type: "HOSPITAL" | "SOCIETY" | "CLINIC" | string;
  country: string;
  city: string;
  state?: string;
  address: string;
  phone: string;
  whatsapp?: string;
  email?: string;
  website?: string;
  services: string[];
  description?: string;
  operatingHours?: string;
  isVerified: boolean;
  isActive: boolean;
}

interface ConsultationBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultCountry?: string | null;
  patientProfile?: {
    name?: string;
    phone?: string;
    age?: number;
  } | null;
  riskBucket?: string;
}

export function ConsultationBookingModal({
  isOpen,
  onClose,
  defaultCountry = "Nigeria",
  patientProfile,
  riskBucket,
}: ConsultationBookingModalProps) {
  // Determine authoritative country for this session
  const activeCountry = defaultCountry || "Nigeria";
  const [filterType, setFilterType] = useState<"ALL" | "HOSPITAL" | "SOCIETY">("ALL");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [facilities, setFacilities] = useState<RegionalFacility[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Callback form expansion state
  const [expandedBookingId, setExpandedBookingId] = useState<string | null>(null);
  const [bookingName, setBookingName] = useState<string>(patientProfile?.name || "");
  const [bookingPhone, setBookingPhone] = useState<string>(patientProfile?.phone || "");
  const [preferredSlot, setPreferredSlot] = useState<string>("Morning (9:00 AM - 12:00 PM)");
  const [patientNotes, setPatientNotes] = useState<string>("");
  const [submittingInquiry, setSubmittingInquiry] = useState<boolean>(false);
  const [inquirySuccessId, setInquirySuccessId] = useState<string | null>(null);
  const [contactFeedback, setContactFeedback] = useState<string | null>(null);

  // Update profile values if available
  useEffect(() => {
    if (patientProfile?.name && !bookingName) {
      setBookingName(patientProfile.name);
    }
    if (patientProfile?.phone && !bookingPhone) {
      setBookingPhone(patientProfile.phone);
    }
  }, [patientProfile]);

  // Fetch facilities dynamically for the patient's country
  useEffect(() => {
    if (!isOpen) return;
    async function fetchPartners() {
      setLoading(true);
      try {
        const typeQuery = filterType !== "ALL" ? `&type=${filterType}` : "";
        const res = await fetch(
          `/api/regional/partners?country=${encodeURIComponent(
            activeCountry
          )}${typeQuery}`
        );
        if (res.ok) {
          const json = await res.json();
          const parsed = (json.data || []).map((item: any) => ({
            ...item,
            services: Array.isArray(item.services)
              ? item.services
              : typeof item.services === "string"
              ? JSON.parse(item.services)
              : [],
          }));
          setFacilities(parsed);
        }
      } catch (err) {
        console.error("Error fetching regional facilities:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchPartners();
  }, [isOpen, activeCountry, filterType]);

  // Direct Contact Action (Phone / WhatsApp)
  const handleDirectContact = async (
    facility: RegionalFacility,
    channel: "PHONE" | "WHATSAPP"
  ) => {
    try {
      await fetch("/api/regional/consultations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          partnerId: facility.id,
          patientName: bookingName || patientProfile?.name || "Patient Visitor",
          patientPhone: bookingPhone || patientProfile?.phone || "Via Direct Link",
          country: facility.country,
          channel: channel,
          patientNotes: `Patient initiated direct ${channel} contact from Risk Assessment (${riskBucket || "General"})`,
        }),
      });

      setContactFeedback(
        `Direct ${channel === "PHONE" ? "Call" : "WhatsApp"} logged. Connecting you with ${facility.name}...`
      );
      setTimeout(() => setContactFeedback(null), 4000);
    } catch (err) {
      console.error("Failed to log contact click:", err);
    }

    if (channel === "PHONE") {
      window.location.href = `tel:${facility.phone.replace(/\s+/g, "")}`;
    } else if (channel === "WHATSAPP" && facility.whatsapp) {
      const cleanWa = facility.whatsapp.replace(/[^0-9]/g, "");
      const msg = encodeURIComponent(
        `Hello ${facility.name}, I recently completed a Heal-Cancer risk assessment and would like to inquire about oncology consultation.`
      );
      window.open(`https://wa.me/${cleanWa}?text=${msg}`, "_blank");
    }
  };

  // Submit Doctor Callback / Consultation Inquiry
  const handleSubmitCallback = async (facility: RegionalFacility) => {
    if (!bookingName.trim() || !bookingPhone.trim()) {
      alert("Please provide your name and contact phone number.");
      return;
    }

    setSubmittingInquiry(true);
    try {
      const res = await fetch("/api/regional/consultations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          partnerId: facility.id,
          patientName: bookingName.trim(),
          patientPhone: bookingPhone.trim(),
          country: facility.country,
          channel: "CALLBACK_REQUEST",
          preferredDate: preferredSlot,
          patientNotes: patientNotes.trim()
            ? `${patientNotes} | Risk: ${riskBucket || "General"}`
            : `Risk Level: ${riskBucket || "General"}`,
        }),
      });

      if (res.ok) {
        setInquirySuccessId(facility.id);
        setTimeout(() => {
          setExpandedBookingId(null);
          setInquirySuccessId(null);
          setPatientNotes("");
        }, 3500);
      } else {
        alert("Failed to record consultation inquiry. Please try calling directly.");
      }
    } catch (err) {
      console.error("Failed to submit callback:", err);
      alert("Network error. Please try calling directly.");
    } finally {
      setSubmittingInquiry(false);
    }
  };

  const filteredFacilities = facilities.filter((f) => {
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    return (
      f.name.toLowerCase().includes(term) ||
      f.city.toLowerCase().includes(term) ||
      f.address.toLowerCase().includes(term) ||
      (f.services && f.services.some((s) => s.toLowerCase().includes(term)))
    );
  });

  const hospitalCount = facilities.filter((f) => f.type === "HOSPITAL").length;
  const societyCount = facilities.filter((f) => f.type === "SOCIETY").length;

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 overflow-y-auto scrollbar-hide modal-no-scrollbar" role="dialog" aria-modal="true">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-[#0B0E17]/65 backdrop-blur-md"
        />

        {/* Modal Window Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 16 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="relative w-full max-w-4xl max-h-[92vh] bg-[#F8F9FC] rounded-[32px] border border-white/80 shadow-2xl flex flex-col overflow-hidden z-10"
        >
          {/* Header Bar */}
          <div className="bg-white px-6 py-5 border-b border-slate-100 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-100/80 flex items-center justify-center text-rose-600 shadow-xs shrink-0">
                <Building2 size={24} />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-xl font-black text-slate-900 tracking-tight">
                    Oncology Care & Support Directory
                  </h3>
                  {/* Dynamic Country Badge — strictly shows current region */}
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-slate-900 text-white shadow-xs">
                    {activeCountry === "Nigeria" ? (
                      <NigeriaFlag className="w-4 h-3" />
                    ) : (
                      <IndiaFlag className="w-4 h-3" />
                    )}
                    {activeCountry} Network
                  </span>
                </div>
                <p className="text-xs text-slate-500 font-medium mt-0.5">
                  Accredited cancer centers, radiotherapy units, and verified patient support societies in {activeCountry}.
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors shrink-0"
              aria-label="Close directory"
            >
              <X size={20} />
            </button>
          </div>

          {/* Feedback Banner */}
          <AnimatePresence>
            {contactFeedback && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-emerald-600 text-white px-6 py-2.5 text-xs font-bold flex items-center justify-between"
              >
                <span>{contactFeedback}</span>
                <Sparkles size={16} />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Clean Controls Bar: Category Filter Tabs & Search */}
          <div className="bg-white/90 backdrop-blur-xs px-6 py-3.5 border-b border-slate-200/60 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shrink-0">
            {/* Category Filter Tabs */}
            <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-2xl border border-slate-200/80">
              <button
                onClick={() => setFilterType("ALL")}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  filterType === "ALL"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                All Facilities ({facilities.length})
              </button>
              <button
                onClick={() => setFilterType("HOSPITAL")}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  filterType === "HOSPITAL"
                    ? "bg-white text-emerald-800 shadow-xs"
                    : "text-slate-600 hover:text-emerald-800"
                }`}
              >
                <Building2 size={13} className="text-emerald-600" />
                Hospitals ({hospitalCount})
              </button>
              <button
                onClick={() => setFilterType("SOCIETY")}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  filterType === "SOCIETY"
                    ? "bg-white text-rose-800 shadow-xs"
                    : "text-slate-600 hover:text-rose-800"
                }`}
              >
                <HeartHandshake size={13} className="text-rose-600" />
                Cancer Societies ({societyCount})
              </button>
            </div>

            {/* City / Specialty Search Input */}
            <div className="relative w-full sm:w-72">
              <Search
                size={14}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                placeholder="Search city, center, services..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-800 placeholder-slate-400 font-medium focus:outline-hidden focus:ring-2 focus:ring-slate-900 shadow-2xs"
              />
            </div>
          </div>

          {/* Directory Body */}
          <div className="flex-1 overflow-y-auto p-5 md:p-6 space-y-4 scrollbar-hide modal-no-scrollbar">
            {loading ? (
              <div className="py-20 flex flex-col items-center justify-center text-slate-400 gap-3">
                <div className="w-8 h-8 border-3 border-slate-900 border-t-transparent rounded-full animate-spin" />
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Loading verified facilities...
                </p>
              </div>
            ) : filteredFacilities.length === 0 ? (
              <div className="py-16 text-center bg-white rounded-3xl border border-slate-200/80 p-8">
                <AlertCircle size={36} className="mx-auto text-slate-300 mb-3" />
                <h4 className="text-base font-bold text-slate-700">No facilities found</h4>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                  Try clearing your search term to see accredited regional partners in {activeCountry}.
                </p>
                <button
                  onClick={() => {
                    setFilterType("ALL");
                    setSearchTerm("");
                  }}
                  className="mt-4 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition-colors"
                >
                  Reset Filter
                </button>
              </div>
            ) : (
              filteredFacilities.map((facility) => {
                const isExpanded = expandedBookingId === facility.id;
                const isHospital = facility.type === "HOSPITAL";
                const isSuccess = inquirySuccessId === facility.id;

                return (
                  <motion.div
                    key={facility.id}
                    layout
                    className="bg-white rounded-[26px] border border-slate-200/80 shadow-[0_2px_12px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.07)] transition-all p-5 md:p-6 overflow-hidden"
                  >
                    {/* Header Row: Visual Icon + Badges + Title */}
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div className="flex items-start gap-4">
                        {/* Facility Avatar */}
                        <div
                          className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                            isHospital
                              ? "bg-emerald-50 text-emerald-600 border border-emerald-100"
                              : "bg-rose-50 text-rose-600 border border-rose-100"
                          }`}
                        >
                          {isHospital ? <Building2 size={24} /> : <HeartHandshake size={24} />}
                        </div>

                        {/* Name & Identity */}
                        <div>
                          {/* Badges Row */}
                          <div className="flex flex-wrap items-center gap-2 mb-1.5">
                            <span
                              className={`text-[11px] font-black uppercase px-2.5 py-0.5 rounded-md tracking-wider flex items-center gap-1 ${
                                isHospital
                                  ? "bg-emerald-50 text-emerald-800 border border-emerald-200/60"
                                  : "bg-rose-50 text-rose-800 border border-rose-200/60"
                              }`}
                            >
                              {isHospital ? "Cancer Hospital" : "Support Society & NGO"}
                            </span>

                            <span className="text-xs font-bold text-slate-600 flex items-center gap-1">
                              <MapPin size={12} className="text-slate-400" />
                              {facility.city}{facility.state ? `, ${facility.state}` : ""}
                            </span>

                            <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50/70 border border-emerald-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                              <ShieldCheck size={12} className="text-emerald-600" />
                              Verified Partner
                            </span>
                          </div>

                          {/* Title */}
                          <h4 className="text-base md:text-lg font-black text-slate-900 leading-snug">
                            {facility.name}
                          </h4>

                          {/* Street Address */}
                          <p className="text-xs text-slate-500 font-medium mt-1 leading-relaxed">
                            {facility.address}
                          </p>
                        </div>
                      </div>

                      {/* Right Meta: Operating Hours & Official Link */}
                      <div className="flex sm:flex-col items-start sm:items-end justify-between sm:justify-start gap-2 shrink-0 pt-1">
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-600 bg-slate-50 border border-slate-200/80 px-2.5 py-1 rounded-xl">
                          <Clock size={12} className="text-slate-400" />
                          {facility.operatingHours || "Mon - Fri Service"}
                        </span>

                        {facility.website && (
                          <a
                            href={facility.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[11px] font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1"
                          >
                            Official Website <ExternalLink size={10} />
                          </a>
                        )}
                      </div>
                    </div>

                    {/* Description Paragraph */}
                    {facility.description && (
                      <p className="text-xs text-slate-600 mt-3.5 pt-3 border-t border-slate-100 font-normal leading-relaxed">
                        {facility.description}
                      </p>
                    )}

                    {/* Key Services & Capabilities */}
                    {facility.services && facility.services.length > 0 && (
                      <div className="mt-3.5 pt-3 border-t border-slate-100">
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-2">
                          Available Services & Clinical Departments:
                        </span>
                        <div className="flex flex-wrap items-center gap-1.5">
                          {facility.services.map((svc, idx) => (
                            <span
                              key={idx}
                              className="text-xs font-semibold px-3 py-1 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200/70 transition-colors"
                            >
                              {svc}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Action Bar (CTAs) */}
                    <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-3.5 border-t border-slate-100">
                      <div className="flex flex-wrap items-center gap-2">
                        {/* Call CTA */}
                        <button
                          onClick={() => handleDirectContact(facility, "PHONE")}
                          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200/80 text-xs font-black transition-colors shadow-2xs"
                        >
                          <Phone size={13} />
                          Call: {facility.phone}
                        </button>

                        {/* WhatsApp CTA */}
                        {facility.whatsapp && (
                          <button
                            onClick={() => handleDirectContact(facility, "WHATSAPP")}
                            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200/80 text-xs font-black transition-colors shadow-2xs"
                          >
                            <MessageCircle size={13} />
                            WhatsApp Desk
                          </button>
                        )}
                      </div>

                      {/* Request Consultation / Callback Button */}
                      <button
                        onClick={() =>
                          setExpandedBookingId(isExpanded ? null : facility.id)
                        }
                        className={`flex items-center gap-2 px-4.5 py-2.5 rounded-xl text-xs font-black transition-all ${
                          isExpanded
                            ? "bg-slate-200 text-slate-800"
                            : "bg-[#121526] hover:bg-slate-800 text-white shadow-xs"
                        }`}
                      >
                        <Calendar size={13} />
                        {isExpanded ? "Close Request Form" : "Request Consultation / Callback"}
                        {isExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                      </button>
                    </div>

                    {/* Inline Consultation Request Drawer */}
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="mt-4 pt-4 border-t border-slate-200/80 bg-slate-50/70 -mx-5 -mb-5 md:-mx-6 md:-mb-6 p-5 md:p-6"
                        >
                          {isSuccess ? (
                            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-3 text-emerald-800">
                              <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
                                <Check size={18} className="text-emerald-700" />
                              </div>
                              <div>
                                <h5 className="text-xs font-black">
                                  Consultation Request Successfully Routed!
                                </h5>
                                <p className="text-[11px] font-medium text-emerald-700">
                                  Our Regional Coordinator will contact you shortly to confirm your appointment at {facility.name}.
                                </p>
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-3">
                              <div className="flex items-center justify-between">
                                <h5 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                                  <Sparkles size={14} className="text-rose-500" />
                                  Clinical Callback Request
                                </h5>
                                <span className="text-[11px] text-slate-500 font-medium">
                                  Confidential & Encrypted
                                </span>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                                    Patient Full Name *
                                  </label>
                                  <input
                                    type="text"
                                    value={bookingName}
                                    onChange={(e) => setBookingName(e.target.value)}
                                    placeholder="e.g. Emeka Okonkwo"
                                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-medium text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-slate-900"
                                  />
                                </div>

                                <div>
                                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                                    Contact Phone / WhatsApp *
                                  </label>
                                  <input
                                    type="tel"
                                    value={bookingPhone}
                                    onChange={(e) => setBookingPhone(e.target.value)}
                                    placeholder="e.g. +234 802 987 6543"
                                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-medium text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-slate-900"
                                  />
                                </div>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                                    Preferred Callback Time
                                  </label>
                                  <select
                                    value={preferredSlot}
                                    onChange={(e) => setPreferredSlot(e.target.value)}
                                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-medium text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-slate-900"
                                  >
                                    <option>Morning (9:00 AM - 12:00 PM)</option>
                                    <option>Afternoon (1:00 PM - 5:00 PM)</option>
                                    <option>Evening (5:00 PM - 8:00 PM)</option>
                                    <option>Urgent - Same Day Clinical Triage</option>
                                  </select>
                                </div>

                                <div>
                                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                                    Specific Questions or Symptoms (Optional)
                                  </label>
                                  <input
                                    type="text"
                                    value={patientNotes}
                                    onChange={(e) => setPatientNotes(e.target.value)}
                                    placeholder="e.g. Seeking chemotherapy second opinion"
                                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-medium text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-slate-900"
                                  />
                                </div>
                              </div>

                              <div className="flex items-center justify-end gap-2 pt-2">
                                <button
                                  type="button"
                                  onClick={() => setExpandedBookingId(null)}
                                  className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-slate-500 hover:text-slate-800"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="button"
                                  disabled={submittingInquiry}
                                  onClick={() => handleSubmitCallback(facility)}
                                  className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black shadow-xs flex items-center gap-2 transition-colors disabled:opacity-50"
                                >
                                  {submittingInquiry ? (
                                    <>
                                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                      Routing Request...
                                    </>
                                  ) : (
                                    <>
                                      <Check size={14} />
                                      Confirm Consultation Request
                                    </>
                                  )}
                                </button>
                              </div>
                            </div>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })
            )}
          </div>

          {/* Modal Footer */}
          <div className="bg-white px-6 py-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <ShieldCheck size={16} className="text-emerald-600" />
              <span>All consultations are tracked and coordinated under strict clinical privacy standards.</span>
            </div>
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition-colors"
            >
              Close
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
