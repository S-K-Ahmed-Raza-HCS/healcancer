"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  User,
  Mail,
  Shield,
  Globe,
  Lock,
  Camera,
  Check,
  AlertCircle,
  KeyRound,
  LogOut,
  Sparkles,
  Building2,
  Stethoscope,
} from "lucide-react";
import { NigeriaFlag, IndiaFlag } from "@/components/ui/CountryFlags";

interface RegionalProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: {
    id?: string;
    name: string;
    email: string;
    role: string;
    country?: string;
    qualification?: string;
    experience?: number;
    imageUrl?: string;
  };
  onProfileUpdated?: (updated: {
    imageUrl?: string;
    qualification?: string;
    experience?: number;
  }) => void;
}

const AVATAR_PRESETS = [
  "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1594824813511-197e41139433?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=150&auto=format&fit=crop&q=80",
];

export function RegionalProfileModal({
  isOpen,
  onClose,
  currentUser,
  onProfileUpdated,
}: RegionalProfileModalProps) {
  const [activeTab, setActiveTab] = useState<"profile" | "security">("profile");

  // Editable non-critical fields
  const [selectedAvatar, setSelectedAvatar] = useState<string>(
    currentUser.imageUrl || AVATAR_PRESETS[0]
  );
  const [customAvatarUrl, setCustomAvatarUrl] = useState<string>("");
  const [qualification, setQualification] = useState<string>(
    currentUser.qualification || "MD, MBBS - Regional Clinical Oncology Lead"
  );
  const [experience, setExperience] = useState<number>(
    currentUser.experience || 12
  );
  const [savingProfile, setSavingProfile] = useState<boolean>(false);
  const [profileSuccess, setProfileSuccess] = useState<boolean>(false);

  // Security / Password Fields
  const [newPassword, setNewPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [savingPassword, setSavingPassword] = useState<boolean>(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<boolean>(false);

  // Logout state
  const [loggingOut, setLoggingOut] = useState<boolean>(false);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileSuccess(false);

    const targetAvatar = customAvatarUrl.trim() || selectedAvatar;

    try {
      const res = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageUrl: targetAvatar,
          qualification: qualification.trim(),
          experience: Number(experience),
        }),
      });

      if (res.ok) {
        setProfileSuccess(true);
        if (onProfileUpdated) {
          onProfileUpdated({
            imageUrl: targetAvatar,
            qualification: qualification.trim(),
            experience: Number(experience),
          });
        }
        setTimeout(() => setProfileSuccess(false), 3000);
      } else {
        alert("Failed to update profile settings.");
      }
    } catch (err) {
      console.error("Profile save error:", err);
      alert("Network error updating profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(false);

    if (newPassword.length < 8) {
      setPasswordError("Password must be at least 8 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("Passwords do not match.");
      return;
    }

    setSavingPassword(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: newPassword }),
      });

      if (res.ok) {
        setPasswordSuccess(true);
        setNewPassword("");
        setConfirmPassword("");
        setTimeout(() => setPasswordSuccess(false), 3500);
      } else {
        const errJson = await res.json().catch(() => ({}));
        setPasswordError(errJson.error || "Failed to update password.");
      }
    } catch (err) {
      setPasswordError("Network error changing password.");
    } finally {
      setSavingPassword(false);
    }
  };

  const handleLogout = async () => {
    if (!confirm("Are you sure you want to sign out of the Regional Coordinator Desk?")) {
      return;
    }
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch (e) {
      console.error("Logout error", e);
    }
    window.location.href = "/regional/login";
  };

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
          className="fixed inset-0 bg-[#0B0E17]/70 backdrop-blur-md"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 16 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="relative w-full max-w-2xl bg-white rounded-[32px] border border-white/80 shadow-2xl flex flex-col overflow-hidden z-10 max-h-[92vh]"
        >
          {/* Header */}
          <div className="bg-[#121526] text-white px-6 py-5 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-white/10 flex items-center justify-center text-[#FF5C77] shrink-0 border border-white/10">
                <User size={22} />
              </div>
              <div>
                <h3 className="text-lg font-black tracking-tight text-white flex items-center gap-2">
                  Coordinator Profile & Settings
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FF4766]/20 text-[#FF5C77] border border-[#FF4766]/30">
                    Live Session
                  </span>
                </h3>
                <p className="text-xs text-slate-400 font-medium">
                  Manage personal clinical profile avatar and secure authentication
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white flex items-center justify-center transition-colors shrink-0"
            >
              <X size={18} />
            </button>
          </div>

          {/* Tab Selector */}
          <div className="px-6 pt-4 pb-2 border-b border-slate-100 flex items-center gap-2 bg-slate-50/50">
            <button
              onClick={() => setActiveTab("profile")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === "profile"
                  ? "bg-slate-900 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              General Profile & Avatar
            </button>
            <button
              onClick={() => setActiveTab("security")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === "security"
                  ? "bg-slate-900 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              <KeyRound size={13} />
              Password & Security
            </button>
          </div>

          {/* Modal Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-5 scrollbar-hide modal-no-scrollbar">
            {activeTab === "profile" ? (
              <form onSubmit={handleSaveProfile} className="space-y-5">
                {/* 1. Avatar Picker Section */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-2">
                    Profile Avatar / Photo
                  </label>
                  <div className="flex items-center gap-4">
                    {/* Current Avatar Preview */}
                    <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-slate-900/10 shadow-md shrink-0 bg-slate-100 flex items-center justify-center">
                      <img
                        src={customAvatarUrl.trim() || selectedAvatar}
                        alt="Coordinator Avatar"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as any).src = AVATAR_PRESETS[0];
                        }}
                      />
                    </div>

                    {/* Preset Avatars */}
                    <div className="flex-1">
                      <p className="text-[11px] font-medium text-slate-500 mb-1.5">
                        Select a verified clinical avatar or paste custom photo URL:
                      </p>
                      <div className="flex items-center gap-2">
                        {AVATAR_PRESETS.map((url, i) => (
                          <button
                            type="button"
                            key={i}
                            onClick={() => {
                              setSelectedAvatar(url);
                              setCustomAvatarUrl("");
                            }}
                            className={`w-10 h-10 rounded-xl overflow-hidden border-2 transition-all ${
                              selectedAvatar === url && !customAvatarUrl
                                ? "border-slate-900 scale-105 shadow-xs"
                                : "border-transparent opacity-70 hover:opacity-100"
                            }`}
                          >
                            <img src={url} alt={`Preset ${i}`} className="w-full h-full object-cover" />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <input
                    type="url"
                    value={customAvatarUrl}
                    onChange={(e) => setCustomAvatarUrl(e.target.value)}
                    placeholder="Or enter image URL: https://example.com/avatar.jpg"
                    className="w-full mt-2.5 px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-slate-900"
                  />
                </div>

                {/* 2. LOCKED CRITICAL IDENTITY NOTICE */}
                <div className="p-3.5 rounded-2xl bg-amber-50/80 border border-amber-200/70 text-xs text-amber-900">
                  <div className="flex items-start gap-2.5">
                    <Lock size={15} className="text-amber-600 shrink-0 mt-0.5" />
                    <p className="leading-relaxed">
                      <strong className="font-bold">Administrative Protection: </strong>
                      Coordinator Name, Work Email, Role, and Jurisdiction Desk are strictly locked for clinical audit integrity. They can only be altered by a SuperAdmin via{" "}
                      <span className="font-mono bg-amber-100 px-1 py-0.5 rounded text-[11px]">
                        healcancersupport.com/dashboard
                      </span>.
                    </p>
                  </div>
                </div>

                {/* 3. Read-Only Identity Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1 flex items-center gap-1">
                      <User size={12} /> Full Name (Locked)
                    </label>
                    <div className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100/80 border border-slate-200 text-xs font-bold text-slate-700 flex items-center justify-between">
                      <span>{currentUser.name}</span>
                      <Lock size={12} className="text-slate-400" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1 flex items-center gap-1">
                      <Mail size={12} /> Official Work Email (Locked)
                    </label>
                    <div className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100/80 border border-slate-200 text-xs font-bold text-slate-700 flex items-center justify-between">
                      <span className="truncate">{currentUser.email}</span>
                      <Lock size={12} className="text-slate-400" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1 flex items-center gap-1">
                      <Shield size={12} /> Assigned Role (Locked)
                    </label>
                    <div className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100/80 border border-slate-200 text-xs font-bold text-slate-700 flex items-center justify-between">
                      <span>Regional Coordinator (FOREIGN_ADMIN)</span>
                      <Lock size={12} className="text-slate-400" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1 flex items-center gap-1">
                      <Globe size={12} /> Desk Jurisdiction (Locked)
                    </label>
                    <div className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100/80 border border-slate-200 text-xs font-bold text-slate-700 flex items-center justify-between">
                      <span className="flex items-center gap-1.5">
                        {currentUser.country === "Nigeria" ? (
                          <NigeriaFlag className="w-4 h-3" />
                        ) : (
                          <IndiaFlag className="w-4 h-3" />
                        )}
                        {currentUser.country || "Nigeria"} Desk Jurisdiction
                      </span>
                      <Lock size={12} className="text-slate-400" />
                    </div>
                  </div>
                </div>

                {/* 4. Editable Clinical Practice Details */}
                <div className="pt-2 border-t border-slate-100 space-y-3">
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                    <Stethoscope size={14} className="text-[#FF4766]" />
                    Clinical Credentials & Specialty
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        Medical Qualification / Title
                      </label>
                      <input
                        type="text"
                        value={qualification}
                        onChange={(e) => setQualification(e.target.value)}
                        placeholder="e.g. MBBS, FWACS, Oncology Director"
                        className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-slate-900"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        Years of Experience
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="60"
                        value={experience}
                        onChange={(e) => setExperience(parseInt(e.target.value) || 0)}
                        className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-slate-900"
                      />
                    </div>
                  </div>
                </div>

                {/* Save Feedback */}
                {profileSuccess && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2 text-emerald-800 text-xs font-bold">
                    <Check size={16} className="text-emerald-600" />
                    <span>Profile settings updated successfully!</span>
                  </div>
                )}

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black shadow-xs flex items-center gap-2 transition-colors disabled:opacity-50"
                  >
                    {savingProfile ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Check size={14} /> Save Profile Settings
                      </>
                    )}
                  </button>
                </div>
              </form>
            ) : (
              /* Security & Password Tab */
              <form onSubmit={handleSavePassword} className="space-y-4">
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
                  <p className="font-semibold text-slate-800 mb-0.5">Secure Password Policy</p>
                  <p className="text-[11px] leading-relaxed">
                    Passwords are encrypted using high-security Argon2id hashing. Use a minimum of 8 characters including mixed case, numbers, and symbols.
                  </p>
                </div>

                {passwordError && (
                  <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-2 text-rose-800 text-xs font-bold">
                    <AlertCircle size={16} className="text-rose-600" />
                    <span>{passwordError}</span>
                  </div>
                )}

                {passwordSuccess && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2 text-emerald-800 text-xs font-bold">
                    <Check size={16} className="text-emerald-600" />
                    <span>Password updated successfully!</span>
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    New Secure Password *
                  </label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password (min 8 chars)"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Confirm New Password *
                  </label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat new password"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-slate-900"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="submit"
                    disabled={savingPassword}
                    className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black shadow-xs flex items-center gap-2 transition-colors disabled:opacity-50"
                  >
                    {savingPassword ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Updating Password...
                      </>
                    ) : (
                      <>
                        <KeyRound size={14} /> Update Password
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Footer: Sign Out CTA */}
          <div className="bg-slate-50 px-6 py-4 border-t border-slate-100 flex items-center justify-between">
            <span className="text-[11px] text-slate-400 font-medium">
              Signed in as {currentUser.email}
            </span>

            <button
              type="button"
              disabled={loggingOut}
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs transition-colors border border-rose-200/70"
            >
              <LogOut size={14} />
              {loggingOut ? "Signing Out..." : "Sign Out from Regional Desk"}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

