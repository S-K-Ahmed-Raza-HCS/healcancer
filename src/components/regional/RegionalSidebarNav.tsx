"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Menu, 
  X,
  LayoutGrid, 
  Plus, 
  Calendar, 
  User, 
  Bell, 
  CreditCard, 
  Crosshair, 
  ChevronRight,
  ShieldCheck,
  Globe,
  Sparkles,
  Building2,
  HeartHandshake
} from "lucide-react";
import { RegionalProfileModal } from "./RegionalProfileModal";

interface RegionalSidebarNavProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  onQuickAction?: () => void;
  userName?: string;
  userEmail?: string;
  userRole?: string;
  userCountry?: string | null;
  userImageUrl?: string;
  userQualification?: string;
  userExperience?: number;
  activeDesk?: string;
  onSelectDesk?: (desk: string) => void;
  onProfileUpdated?: (updated: {
    imageUrl?: string;
    qualification?: string;
    experience?: number;
  }) => void;
}

export function RegionalSidebarNav({
  activeTab,
  onTabChange,
  onQuickAction,
  userName = "Regional Coordinator",
  userEmail = "coordinator.nigeria@healcancer.org",
  userRole = "International Desk",
  userCountry,
  userImageUrl,
  userQualification,
  userExperience,
  activeDesk = "Nigeria",
  onSelectDesk,
  onProfileUpdated,
}: RegionalSidebarNavProps) {
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState<boolean>(false);

  const toggleSidebar = () => {
    setIsExpanded((prev) => !prev);
  };

  const navItems = [
    {
      id: "dashboard",
      label: "Dashboard Overview",
      icon: <LayoutGrid size={20} />,
      badge: "Live",
    },
    {
      id: "calendar",
      label: "Appointments & Calls",
      icon: <Calendar size={20} />,
    },
    {
      id: "patients",
      label: "Patient Triage Roster",
      icon: <User size={20} />,
    },
    {
      id: "notifications",
      label: "Urgent Alerts",
      icon: <Bell size={20} />,
      badge: "2 New",
      badgeColor: "bg-[#FF5C77] text-white",
    },
    {
      id: "prescriptions",
      label: "Prescriptions & Care",
      icon: <CreditCard size={20} />,
    },
    {
      id: "partners",
      label: "Hospitals & Societies",
      icon: <Building2 size={20} />,
      badge: "Partners",
    },
    {
      id: "consultations",
      label: "Consultation Leads",
      icon: <HeartHandshake size={20} />,
      badge: "Leads",
    },
    {
      id: "analytics",
      label: "Regional Metrics",
      icon: <Crosshair size={20} />,
    },
  ];

  return (
    <>
      {/* Optional backdrop on mobile when expanded */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsExpanded(false)}
            className="md:hidden fixed inset-0 bg-black/50 backdrop-blur-xs z-30"
          />
        )}
      </AnimatePresence>

      {/* Animated Sliding Sidebar Container */}
      <motion.aside
        initial={false}
        animate={{ width: isExpanded ? 275 : 78 }}
        transition={{ type: "spring", stiffness: 350, damping: 30 }}
        className="my-3 ml-3 md:my-4 md:ml-4 h-[calc(100vh-1.5rem)] md:h-[calc(100vh-2rem)] bg-[#121526] text-white flex flex-col justify-between py-3.5 md:py-4 select-none shrink-0 rounded-[32px] md:rounded-[36px] border border-white/10 shadow-2xl shadow-slate-900/20 overflow-hidden z-40"
      >
        {/* 1. Brand Squircle & Managed Hamburger / Cross Toggle (Shrink-0) */}
        <div className={`mb-3 shrink-0 transition-all ${isExpanded ? "px-4 flex items-center justify-between" : "px-3 flex flex-col items-center gap-2"}`}>
          <div className="flex items-center gap-3">
            {/* Brand Squircle with Glowing Coral Center */}
            <div 
              onClick={toggleSidebar}
              title={isExpanded ? "Collapse Sidebar" : "Expand Sidebar"}
              className="w-11 h-11 rounded-2xl bg-[#1C2035] border border-white/10 flex items-center justify-center shadow-lg shrink-0 group cursor-pointer hover:border-[#FF5C77]/40 transition-colors"
            >
              <div className="w-5.5 h-5.5 rounded-lg bg-gradient-to-tr from-[#FF4766] to-[#FF6B8B] shadow-[0_0_12px_rgba(255,71,102,0.6)] flex items-center justify-center">
                <div className="w-2 h-2 rounded-sm bg-white/90" />
              </div>
            </div>

            {/* Brand Text when Expanded */}
            <AnimatePresence>
              {isExpanded && (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.15 }}
                  className="overflow-hidden whitespace-nowrap"
                >
                  <h3 className="font-bold text-sm text-white tracking-tight leading-tight">Heal-Cancer</h3>
                  <p className="text-[10px] text-[#FF5C77] font-semibold tracking-wider uppercase">Regional Desk</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Toggle Button: Visible Centered Hamburger when Collapsed, Transforms to Cross when Expanded */}
          <motion.button
            type="button"
            onClick={toggleSidebar}
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            title={isExpanded ? "Collapse Sidebar" : "Expand Navigation"}
            className={`rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-slate-300 hover:text-white flex items-center justify-center transition-all shrink-0 cursor-pointer ${
              isExpanded ? "w-8 h-8" : "w-11 h-8"
            }`}
          >
            <AnimatePresence mode="wait" initial={false}>
              {isExpanded ? (
                <motion.div
                  key="close"
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  <X size={17} className="stroke-[2.5]" />
                </motion.div>
              ) : (
                <motion.div
                  key="menu"
                  initial={{ rotate: 90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: -90, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  <Menu size={18} className="stroke-[2.5]" />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.button>
        </div>

        {/* 2. Scrollable Navigation Links List (Scrollable on small screens so bottom profile is never pushed away) */}
        <div className="flex-1 min-h-0 flex flex-col overflow-y-auto overflow-x-hidden [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden w-full">
          <nav className="px-2.5 md:px-3 space-y-1 w-full">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  className={`w-full flex items-center gap-3.5 px-3 py-2 rounded-2xl transition-all duration-200 text-left group ${
                    isActive
                      ? "bg-[#FF5C77]/10 text-[#FF5C77] border border-[#FF5C77]/40 shadow-[0_0_15px_rgba(255,92,119,0.15)]"
                      : "text-slate-400 hover:text-white hover:bg-white/5 border border-transparent"
                  }`}
                >
                  {/* Icon */}
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                      isActive ? "text-[#FF5C77]" : "group-hover:text-white"
                    }`}
                  >
                    {item.icon}
                  </div>

                  {/* Expanded Label */}
                  {isExpanded && (
                    <motion.div
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.15 }}
                      className="flex-1 flex items-center justify-between whitespace-nowrap overflow-hidden"
                    >
                      <span className="text-xs font-semibold tracking-tight">{item.label}</span>
                      {item.badge && (
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            item.badgeColor || "bg-white/10 text-slate-300"
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </motion.div>
                  )}
                </button>
              );
            })}

            {/* 3. Floating Coral Plus Button (Outreach Action) */}
            <div className="py-2 flex items-center justify-center w-full">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: "spring", stiffness: 400, damping: 20 }}
                onClick={onQuickAction}
                title="Initiate Fast Patient Outreach"
                className={`flex items-center justify-center rounded-full bg-gradient-to-tr from-[#FF4766] to-[#FF6B8B] text-white shadow-lg shadow-[#FF4766]/35 transition-all ${
                  isExpanded ? "w-full py-2.5 px-4 gap-2 rounded-2xl" : "w-10 h-10"
                }`}
              >
                <Plus size={20} className="stroke-[2.5] shrink-0" />
                {isExpanded && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-xs font-bold whitespace-nowrap"
                  >
                    Direct Outreach
                  </motion.span>
                )}
              </motion.button>
            </div>
          </nav>
        </div>

        {/* 4. Footer Profile Button (Shrink-0 Pinned to Bottom with Locked Criticals & Logout) */}
        <div className="px-2.5 md:px-3 pt-2.5 border-t border-[#1E2338] w-full shrink-0">
          <button
            type="button"
            onClick={() => setIsProfileModalOpen(true)}
            title="Open Coordinator Profile & Settings"
            className="w-full flex items-center justify-between gap-2.5 p-1 md:p-1.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/5 transition-all text-left group"
          >
            {/* User Avatar & Info */}
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-400 via-rose-400 to-[#FF4766] p-0.5 shadow-md shrink-0 overflow-hidden relative flex items-center justify-center">
                {userImageUrl ? (
                  <img
                    src={userImageUrl}
                    alt={userName}
                    className="w-full h-full object-cover rounded-[14px]"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                      const fallback = e.currentTarget.parentElement?.querySelector(".avatar-initials");
                      if (fallback) (fallback as HTMLElement).style.display = "flex";
                    }}
                  />
                ) : null}
                <div 
                  className={`avatar-initials w-full h-full rounded-[14px] bg-[#121526] flex items-center justify-center text-xs font-black text-white ${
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

              {isExpanded && (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="min-w-0"
                >
                  <h4 className="text-xs font-bold text-white truncate group-hover:text-[#FF5C77] transition-colors">{userName}</h4>
                  <p className="text-[10px] text-slate-400 truncate">{userRole}</p>
                </motion.div>
              )}
            </div>

            {isExpanded && (
              <span className="text-slate-400 group-hover:text-white transition-colors pr-1">
                <ChevronRight size={16} />
              </span>
            )}
          </button>
        </div>
      </motion.aside>

      {/* Regional Coordinator Profile & Settings Modal */}
      <RegionalProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        currentUser={{
          name: userName,
          email: userEmail,
          role: userRole,
          country: userCountry || undefined,
          qualification: userQualification,
          experience: userExperience,
          imageUrl: userImageUrl,
        }}
        onProfileUpdated={onProfileUpdated}
      />
    </>
  );
}
