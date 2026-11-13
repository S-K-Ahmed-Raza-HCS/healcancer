"use client";

import React, { useState, useMemo } from "react";
import { X, Link2, Copy, Check, MapPin, Tag } from "lucide-react";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { NIGERIA_STATES, getNigeriaLgasForState } from "@/lib/locations/nigeria";
import { INDIA_STATES_AND_UTS } from "@/lib/locations/india";

interface OutreachLinkBuilderModalProps {
  open: boolean;
  onClose: () => void;
  defaultCountry?: string;
}

export function OutreachLinkBuilderModal({
  open,
  onClose,
  defaultCountry = "Nigeria",
}: OutreachLinkBuilderModalProps) {
  const isNigeria = defaultCountry === "Nigeria";
  const [selectedState, setSelectedState] = useState<string>("");
  const [selectedLga, setSelectedLga] = useState<string>("");
  const [programTag, setProgramTag] = useState<string>("");
  const [copied, setCopied] = useState(false);

  const lgaOptions = useMemo(() => {
    if (!isNigeria || !selectedState) return [];
    return getNigeriaLgasForState(selectedState);
  }, [isNigeria, selectedState]);

  const generatedUrl = useMemo(() => {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "https://healcancersupport.com";
    const params = new URLSearchParams();
    params.set("country", isNigeria ? "Nigeria" : "India");
    if (selectedState) params.set("state", selectedState);
    if (selectedLga.trim()) params.set("lga", selectedLga.trim());
    if (programTag.trim()) params.set("program", programTag.trim());
    return `${origin}/risk-check?${params.toString()}`;
  }, [isNigeria, selectedState, selectedLga, programTag]);

  if (!open) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard denied
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-xs overflow-y-auto scrollbar-hide modal-no-scrollbar" role="dialog" aria-modal="true">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-5 max-h-[92vh] overflow-y-auto scrollbar-hide modal-no-scrollbar">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Link2 size={18} className="text-blue-600" />
              Create Outreach Camp Link
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Share this link with volunteers or generate a QR code for an outreach event. Country, State, LGA, and Program tag will auto-fill for every patient.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center shrink-0"
          >
            <X size={16} />
          </button>
        </div>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">
              {isNigeria ? "Target State (Nigeria)" : "Target State / UT (India)"}
            </label>
            <SearchableSelect
              options={isNigeria ? NIGERIA_STATES : INDIA_STATES_AND_UTS}
              value={selectedState}
              onChange={(st) => {
                setSelectedState(st);
                if (isNigeria) setSelectedLga("");
              }}
              placeholder={isNigeria ? "Select State (e.g. Lagos, Enugu, FCT)" : "Select State"}
              searchPlaceholder="Search state..."
              icon={<MapPin size={15} />}
            />
          </div>

          {isNigeria ? (
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">Target LGA</label>
              <SearchableSelect
                options={lgaOptions}
                value={selectedLga}
                onChange={setSelectedLga}
                disabled={!selectedState}
                placeholder={selectedState ? `Select LGA in ${selectedState}` : "Select State first"}
                searchPlaceholder="Search LGA..."
                icon={<MapPin size={15} />}
              />
            </div>
          ) : (
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">City / District (Optional)</label>
              <input
                type="text"
                value={selectedLga}
                onChange={(e) => setSelectedLga(e.target.value)}
                placeholder="e.g. Mumbai, Bengaluru"
                className="w-full h-11 px-3.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Tag size={13} className="text-slate-400" />
              Program / Camp Name
            </label>
            <input
              type="text"
              value={programTag}
              onChange={(e) => setProgramTag(e.target.value)}
              placeholder="e.g. Nsukka-Rural-Screening-2026"
              className="w-full h-11 px-3.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Ready-to-Share Camp URL
            </p>
            <p className="text-xs font-mono text-slate-800 break-all select-all">
              {generatedUrl}
            </p>
            <button
              type="button"
              onClick={handleCopy}
              className="w-full h-10 rounded-xl bg-[#161928] hover:bg-[#2B314C] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors"
            >
              {copied ? (
                <>
                  <Check size={14} className="text-emerald-400" />
                  <span>Copied to Clipboard!</span>
                </>
              ) : (
                <>
                  <Copy size={14} />
                  <span>Copy Outreach Link</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

