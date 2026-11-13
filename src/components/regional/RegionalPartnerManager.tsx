"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Building2,
  HeartHandshake,
  Plus,
  Search,
  MapPin,
  Phone,
  MessageCircle,
  Globe,
  Clock,
  ShieldCheck,
  Edit2,
  Power,
  X,
  Check,
  AlertCircle,
  Tag,
  ExternalLink,
} from "lucide-react";
import { NigeriaFlag, IndiaFlag } from "@/components/ui/CountryFlags";

export interface FacilityItem {
  id: string;
  name: string;
  type: string;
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

interface RegionalPartnerManagerProps {
  userCountry?: string;
  userName?: string;
}

const COMMON_SERVICES = [
  "Radiation Oncology",
  "Linear Accelerator (LINAC)",
  "Chemotherapy Infusion",
  "Surgical Oncology",
  "Mammography & Screening",
  "Brachytherapy",
  "Nuclear Medicine",
  "Patient Financial Aid",
  "Support Group Meetings",
  "Nutritional Counseling",
  "Palliative Care Support",
  "Early Detection Clinics",
];

export function RegionalPartnerManager({
  userCountry = "Nigeria",
  userName = "Coordinator",
}: RegionalPartnerManagerProps) {
  const [facilities, setFacilities] = useState<FacilityItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [filterType, setFilterType] = useState<"ALL" | "HOSPITAL" | "SOCIETY">("ALL");

  // Modal State (Create or Edit)
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingFacility, setEditingFacility] = useState<FacilityItem | null>(null);

  // Form Fields
  const [formName, setFormName] = useState<string>("");
  const [formType, setFormType] = useState<string>("HOSPITAL");
  const [formCity, setFormCity] = useState<string>("");
  const [formState, setFormState] = useState<string>("");
  const [formAddress, setFormAddress] = useState<string>("");
  const [formPhone, setFormPhone] = useState<string>("");
  const [formWhatsApp, setFormWhatsApp] = useState<string>("");
  const [formEmail, setFormEmail] = useState<string>("");
  const [formWebsite, setFormWebsite] = useState<string>("");
  const [formDescription, setFormDescription] = useState<string>("");
  const [formOperatingHours, setFormOperatingHours] = useState<string>("");
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [customService, setCustomService] = useState<string>("");
  const [saving, setSaving] = useState<boolean>(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Fetch Facilities
  const fetchFacilities = useCallback(async () => {
    setLoading(true);
    try {
      const countryParam = userCountry ? `?country=${encodeURIComponent(userCountry)}&activeOnly=false` : "?activeOnly=false";
      const res = await fetch(`/api/regional/partners${countryParam}`);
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
      console.error("Failed to fetch regional facilities:", err);
    } finally {
      setLoading(false);
    }
  }, [userCountry]);

  useEffect(() => {
    fetchFacilities();
  }, [fetchFacilities]);

  // Open Create Modal
  const handleOpenCreate = () => {
    setEditingFacility(null);
    setFormName("");
    setFormType("HOSPITAL");
    setFormCity(userCountry === "Nigeria" ? "Abuja" : "Mumbai");
    setFormState("");
    setFormAddress("");
    setFormPhone("");
    setFormWhatsApp("");
    setFormEmail("");
    setFormWebsite("");
    setFormDescription("");
    setFormOperatingHours("Mon - Fri: 8:00 AM - 5:00 PM");
    setSelectedServices(["Radiation Oncology", "Chemotherapy Infusion"]);
    setFormError(null);
    setIsModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (fac: FacilityItem) => {
    setEditingFacility(fac);
    setFormName(fac.name);
    setFormType(fac.type);
    setFormCity(fac.city);
    setFormState(fac.state || "");
    setFormAddress(fac.address);
    setFormPhone(fac.phone);
    setFormWhatsApp(fac.whatsapp || "");
    setFormEmail(fac.email || "");
    setFormWebsite(fac.website || "");
    setFormDescription(fac.description || "");
    setFormOperatingHours(fac.operatingHours || "");
    setSelectedServices(fac.services || []);
    setFormError(null);
    setIsModalOpen(true);
  };

  // Toggle Service Tag
  const toggleService = (tag: string) => {
    setSelectedServices((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  // Add Custom Service
  const addCustomService = () => {
    if (customService.trim() && !selectedServices.includes(customService.trim())) {
      setSelectedServices((prev) => [...prev, customService.trim()]);
      setCustomService("");
    }
  };

  // Save (Create or Update)
  const handleSaveFacility = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formCity.trim() || !formAddress.trim() || !formPhone.trim()) {
      setFormError("Name, City, Address, and Phone number are required.");
      return;
    }

    setSaving(true);
    setFormError(null);

    const payload = {
      name: formName.trim(),
      type: formType,
      country: userCountry || "Nigeria",
      city: formCity.trim(),
      state: formState.trim() || null,
      address: formAddress.trim(),
      phone: formPhone.trim(),
      whatsapp: formWhatsApp.trim() || null,
      email: formEmail.trim() || null,
      website: formWebsite.trim() || null,
      services: selectedServices,
      description: formDescription.trim() || null,
      operatingHours: formOperatingHours.trim() || null,
      isVerified: true,
    };

    try {
      if (editingFacility) {
        // Update
        const res = await fetch(`/api/regional/partners/${editingFacility.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("Failed to update facility");
      } else {
        // Create
        const res = await fetch(`/api/regional/partners`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("Failed to create facility");
      }

      setIsModalOpen(false);
      fetchFacilities();
    } catch (err: any) {
      setFormError(err.message || "Failed to save facility details.");
    } finally {
      setSaving(false);
    }
  };

  // Toggle Active/Inactive Status
  const handleToggleActive = async (fac: FacilityItem) => {
    try {
      const res = await fetch(`/api/regional/partners/${fac.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !fac.isActive }),
      });
      if (res.ok) {
        setFacilities((prev) =>
          prev.map((item) =>
            item.id === fac.id ? { ...item, isActive: !item.isActive } : item
          )
        );
      }
    } catch (err) {
      console.error("Failed to toggle status:", err);
    }
  };

  const filtered = facilities.filter((f) => {
    if (filterType !== "ALL" && f.type !== filterType) return false;
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    return (
      f.name.toLowerCase().includes(term) ||
      f.city.toLowerCase().includes(term) ||
      f.address.toLowerCase().includes(term)
    );
  });

  const hospitalCount = facilities.filter((f) => f.type === "HOSPITAL").length;
  const societyCount = facilities.filter((f) => f.type === "SOCIETY").length;

  return (
    <div className="w-full flex flex-col h-full">
      {/* Top Header Card */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-6 border-b border-slate-100">
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200/80 whitespace-nowrap">
              {userCountry === "India" ? <IndiaFlag className="w-3.5 h-2.5" /> : <NigeriaFlag className="w-3.5 h-2.5" />}
              {userCountry} Oncology Directory
            </span>
            <span className="text-[11px] font-semibold text-slate-400">• Verified Facilities</span>
          </div>
          <h2 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">
            Cancer Care & Support Network
          </h2>
          <p className="text-xs text-slate-500 font-medium mt-1 max-w-2xl">
            Maintain verified cancer hospitals, radiotherapy centers, and non-profit patient societies for your jurisdiction.
          </p>
        </div>

        {/* Action Button: Add Facility */}
        <button
          onClick={handleOpenCreate}
          className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-[#121526] hover:bg-slate-800 text-white text-xs font-black shadow-md shadow-slate-300/40 transition-all active:scale-95 shrink-0 self-start sm:self-center"
        >
          <Plus size={16} />
          Add Verified Partner Facility
        </button>
      </div>

      {/* KPI Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <div className="bg-[#F8F9FD] rounded-2xl p-4 border border-slate-200/60">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Total Facilities
          </p>
          <p className="text-2xl font-black text-slate-900 mt-1">{facilities.length}</p>
        </div>
        <div className="bg-[#E8F8F0] rounded-2xl p-4 border border-emerald-100">
          <p className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider flex items-center gap-1">
            <Building2 size={12} /> Cancer Hospitals
          </p>
          <p className="text-2xl font-black text-emerald-900 mt-1">{hospitalCount}</p>
        </div>
        <div className="bg-[#FDF0F3] rounded-2xl p-4 border border-rose-100">
          <p className="text-[11px] font-bold text-rose-700 uppercase tracking-wider flex items-center gap-1">
            <HeartHandshake size={12} /> Support Societies
          </p>
          <p className="text-2xl font-black text-rose-900 mt-1">{societyCount}</p>
        </div>
        <div className="bg-[#EFF6FF] rounded-2xl p-4 border border-blue-100">
          <p className="text-[11px] font-bold text-blue-700 uppercase tracking-wider">
            Active in Directory
          </p>
          <p className="text-2xl font-black text-blue-900 mt-1">
            {facilities.filter((f) => f.isActive).length}
          </p>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-2xl">
          <button
            onClick={() => setFilterType("ALL")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
              filterType === "ALL" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500 hover:text-slate-900"
            }`}
          >
            All Partners ({facilities.length})
          </button>
          <button
            onClick={() => setFilterType("HOSPITAL")}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
              filterType === "HOSPITAL" ? "bg-white text-emerald-700 shadow-xs" : "text-slate-500 hover:text-slate-900"
            }`}
          >
            <Building2 size={13} /> Hospitals ({hospitalCount})
          </button>
          <button
            onClick={() => setFilterType("SOCIETY")}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
              filterType === "SOCIETY" ? "bg-white text-rose-700 shadow-xs" : "text-slate-500 hover:text-slate-900"
            }`}
          >
            <HeartHandshake size={13} /> Societies ({societyCount})
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search facility name, city, address..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-2xl bg-white border border-slate-200 text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-slate-900 shadow-xs"
          />
        </div>
      </div>

      {/* Facilities Grid */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-1 scrollbar-hide">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center text-slate-400 gap-3">
            <div className="w-8 h-8 border-3 border-slate-900 border-t-transparent rounded-full animate-spin" />
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Loading partner directory...
            </p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center bg-slate-50 rounded-3xl border border-dashed border-slate-200 p-8">
            <Building2 size={36} className="mx-auto text-slate-300 mb-3" />
            <h4 className="text-sm font-bold text-slate-700">No partner facilities found</h4>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Add your first hospital or cancer support society using the button above.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            {filtered.map((fac) => {
              const isHosp = fac.type === "HOSPITAL";

              return (
                <div
                  key={fac.id}
                  className={`bg-white rounded-[26px] border transition-all p-5 flex flex-col justify-between ${
                    fac.isActive
                      ? "border-slate-200/80 shadow-[0_2px_12px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_20px_rgba(0,0,0,0.06)]"
                      : "border-slate-200/50 opacity-60 bg-slate-50/50"
                  }`}
                >
                  <div>
                    {/* Top Row: Avatar + Type + Status */}
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex items-start gap-3">
                        <div
                          className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                            isHosp
                              ? "bg-emerald-50 text-emerald-600 border border-emerald-100"
                              : "bg-rose-50 text-rose-600 border border-rose-100"
                          }`}
                        >
                          {isHosp ? <Building2 size={22} /> : <HeartHandshake size={22} />}
                        </div>

                        <div>
                          <div className="flex flex-wrap items-center gap-1.5 mb-1">
                            <span
                              className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-md tracking-wider flex items-center gap-1 ${
                                isHosp
                                  ? "bg-emerald-50 text-emerald-800 border border-emerald-200/60"
                                  : "bg-rose-50 text-rose-800 border border-rose-200/60"
                              }`}
                            >
                              {isHosp ? "Cancer Hospital" : "Support Society"}
                            </span>
                            <span className="text-xs font-bold text-slate-500 flex items-center gap-1">
                              <MapPin size={11} className="text-slate-400" />
                              {fac.city}{fac.state ? `, ${fac.state}` : ""}
                            </span>
                          </div>

                          <h4 className="text-base font-black text-slate-900 leading-snug">
                            {fac.name}
                          </h4>
                        </div>
                      </div>

                      {/* Active / Inactive Pill */}
                      <button
                        onClick={() => handleToggleActive(fac)}
                        title={fac.isActive ? "Click to deactivate" : "Click to activate"}
                        className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full flex items-center gap-1 transition-colors shrink-0 ${
                          fac.isActive
                            ? "bg-emerald-100/70 text-emerald-800 hover:bg-emerald-200"
                            : "bg-slate-200 text-slate-600 hover:bg-slate-300"
                        }`}
                      >
                        <Power size={10} />
                        {fac.isActive ? "Active" : "Inactive"}
                      </button>
                    </div>

                    <p className="text-xs text-slate-500 mt-1 font-medium leading-relaxed">
                      {fac.address}
                    </p>

                    {/* Contact Badges */}
                    <div className="flex flex-wrap items-center gap-2 mt-3 text-xs">
                      <span className="inline-flex items-center gap-1 font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-xl">
                        <Phone size={12} className="text-blue-500" />
                        {fac.phone}
                      </span>
                      {fac.whatsapp && (
                        <span className="inline-flex items-center gap-1 font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-xl">
                          <MessageCircle size={12} className="text-emerald-500" />
                          {fac.whatsapp}
                        </span>
                      )}
                      {fac.operatingHours && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
                          <Clock size={11} className="text-slate-400" />
                          {fac.operatingHours}
                        </span>
                      )}
                    </div>

                    {/* Services Chips */}
                    {fac.services && fac.services.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 mt-3 pt-3 border-t border-slate-100">
                        {fac.services.slice(0, 4).map((s, idx) => (
                          <span
                            key={idx}
                            className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-50 text-slate-600 border border-slate-200/60"
                          >
                            {s}
                          </span>
                        ))}
                        {fac.services.length > 4 && (
                          <span className="text-[10px] font-bold text-slate-400">
                            +{fac.services.length - 4} more
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Card Bottom: Edit & Manage */}
                  <div className="flex items-center justify-between gap-2 mt-4 pt-3 border-t border-slate-100">
                    <span className="text-[11px] font-bold text-slate-400 flex items-center gap-1">
                      <ShieldCheck size={12} className="text-emerald-500" /> Verified Entry
                    </span>

                    <button
                      onClick={() => handleOpenEdit(fac)}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
                    >
                      <Edit2 size={12} /> Edit Details
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Create / Edit Facility Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto scrollbar-hide modal-no-scrollbar" role="dialog" aria-modal="true">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="fixed inset-0 bg-[#0B0E17]/65 backdrop-blur-md"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              className="relative w-full max-w-2xl bg-white rounded-[32px] border border-slate-200 shadow-2xl p-6 md:p-8 z-10 max-h-[90vh] overflow-y-auto scrollbar-hide modal-no-scrollbar"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
                <div>
                  <h3 className="text-lg font-black text-slate-900">
                    {editingFacility ? "Edit Partner Facility" : "Add Verified Partner Facility"}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Jurisdiction: <span className="font-bold text-slate-800">{userCountry} Desk</span>
                  </p>
                </div>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors"
                >
                  <X size={18} />
                </button>
              </div>

              {formError && (
                <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-2 text-rose-700 text-xs font-bold">
                  <AlertCircle size={16} />
                  <span>{formError}</span>
                </div>
              )}

              {/* Form */}
              <form onSubmit={handleSaveFacility} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Facility Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      placeholder="e.g. Lagos University Teaching Hospital"
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Facility Type *
                    </label>
                    <select
                      value={formType}
                      onChange={(e) => setFormType(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-slate-900"
                    >
                      <option value="HOSPITAL">Cancer Hospital / Center</option>
                      <option value="SOCIETY">Cancer Support Society / NGO</option>
                      <option value="CLINIC">Diagnostic / Screening Clinic</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      City *
                    </label>
                    <input
                      type="text"
                      required
                      value={formCity}
                      onChange={(e) => setFormCity(e.target.value)}
                      placeholder="e.g. Abuja or Lagos"
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      State / Province
                    </label>
                    <input
                      type="text"
                      value={formState}
                      onChange={(e) => setFormState(e.target.value)}
                      placeholder="e.g. FCT or Lagos State"
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Street Address *
                  </label>
                  <input
                    type="text"
                    required
                    value={formAddress}
                    onChange={(e) => setFormAddress(e.target.value)}
                    placeholder="e.g. Plot 132 Central District, Garki"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-slate-900"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Primary Phone *
                    </label>
                    <input
                      type="tel"
                      required
                      value={formPhone}
                      onChange={(e) => setFormPhone(e.target.value)}
                      placeholder="e.g. +234 9 291 4101"
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      WhatsApp Line (Optional)
                    </label>
                    <input
                      type="tel"
                      value={formWhatsApp}
                      onChange={(e) => setFormWhatsApp(e.target.value)}
                      placeholder="e.g. +234 818 834 7020"
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-slate-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={formEmail}
                      onChange={(e) => setFormEmail(e.target.value)}
                      placeholder="e.g. oncology@hospital.gov.ng"
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Website URL
                    </label>
                    <input
                      type="url"
                      value={formWebsite}
                      onChange={(e) => setFormWebsite(e.target.value)}
                      placeholder="https://example.com"
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Operating Hours
                  </label>
                  <input
                    type="text"
                    value={formOperatingHours}
                    onChange={(e) => setFormOperatingHours(e.target.value)}
                    placeholder="Mon - Fri: 8:00 AM - 5:00 PM (24/7 Emergency)"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-slate-900"
                  />
                </div>

                {/* Services Multi-selector */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1.5 flex items-center gap-1">
                    <Tag size={12} /> Specialties & Services Offered
                  </label>
                  <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-2 bg-slate-50 rounded-xl border border-slate-200 scrollbar-hide">
                    {COMMON_SERVICES.map((svc) => {
                      const isSel = selectedServices.includes(svc);
                      return (
                        <button
                          type="button"
                          key={svc}
                          onClick={() => toggleService(svc)}
                          className={`text-[11px] font-bold px-2.5 py-1 rounded-lg transition-colors flex items-center gap-1 ${
                            isSel
                              ? "bg-slate-900 text-white"
                              : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                          }`}
                        >
                          {isSel && <Check size={11} />}
                          {svc}
                        </button>
                      );
                    })}
                  </div>

                  {/* Custom Service Input */}
                  <div className="flex items-center gap-2 mt-2">
                    <input
                      type="text"
                      placeholder="Add custom service or badge..."
                      value={customService}
                      onChange={(e) => setCustomService(e.target.value)}
                      className="flex-1 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800"
                    />
                    <button
                      type="button"
                      onClick={addCustomService}
                      className="px-3 py-1.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold transition-colors"
                    >
                      Add
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Clinical Description / Overview
                  </label>
                  <textarea
                    rows={3}
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    placeholder="Describe cancer center capabilities, tumor boards, financial assistance programs..."
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-slate-900"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-900"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black shadow-xs flex items-center gap-2 transition-colors disabled:opacity-50"
                  >
                    {saving ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Check size={14} />
                        {editingFacility ? "Update Facility" : "Add Facility"}
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

