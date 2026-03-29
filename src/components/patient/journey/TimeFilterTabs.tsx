"use client";

import React from "react";
import { motion } from "framer-motion";

export type TimeFilter = "24h" | "7d" | "30d" | "3m" | "6m" | "1y";

const FILTERS: { label: string; value: TimeFilter }[] = [
  { label: "24h", value: "24h" },
  { label: "7 Days", value: "7d" },
  { label: "30 Days", value: "30d" },
  { label: "3 Months", value: "3m" },
  { label: "6 Months", value: "6m" },
  { label: "1 Year", value: "1y" },
];

interface TimeFilterTabsProps {
  activeFilter: TimeFilter;
  onFilterChange: (filter: TimeFilter) => void;
}

export default function TimeFilterTabs({ activeFilter, onFilterChange }: TimeFilterTabsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2 p-1 bg-white/50 backdrop-blur-sm border border-slate-200/60 rounded-xl shadow-sm">
      {FILTERS.map((f) => {
        const isActive = activeFilter === f.value;
        return (
          <button
            key={f.value}
            onClick={() => onFilterChange(f.value)}
            className={`relative px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
              isActive ? "text-blue-700" : "text-slate-500 hover:text-slate-800 hover:bg-slate-100/50"
            }`}
          >
            {isActive && (
              <motion.div
                layoutId="active-filter"
                className="absolute inset-0 bg-blue-100/80 rounded-lg -z-10"
                transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
              />
            )}
            <span className="relative z-10">{f.label}</span>
          </button>
        );
      })}
    </div>
  );
}
