"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { Hospital, FlaskConical, Stethoscope } from "lucide-react";

interface FilterBarProps {
  filterType: "hospital" | "laboratory" | "both";
  onFilterChange: (type: "hospital" | "laboratory" | "both") => void;
}

export function FilterBar({ filterType, onFilterChange }: FilterBarProps) {
  return (
    <div className="flex bg-gray-100/50 p-1 rounded-xl w-fit">
      <button
        onClick={() => onFilterChange("both")}
        className={cn(
          "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
          filterType === "both"
            ? "bg-white text-gray-900 shadow-sm ring-1 ring-gray-900/5"
            : "text-gray-500 hover:text-gray-900"
        )}
      >
        <Stethoscope className="w-4 h-4" />
        <span className="hidden sm:inline">All Places</span>
        <span className="sm:hidden">All</span>
      </button>
      
      <button
        onClick={() => onFilterChange("hospital")}
        className={cn(
          "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
          filterType === "hospital"
            ? "bg-white text-gray-900 shadow-sm ring-1 ring-gray-900/5"
            : "text-gray-500 hover:text-gray-900"
        )}
      >
        <Hospital className="w-4 h-4 text-red-500" />
        <span className="hidden sm:inline">Hospitals</span>
      </button>

      <button
        onClick={() => onFilterChange("laboratory")}
        className={cn(
          "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
          filterType === "laboratory"
            ? "bg-white text-gray-900 shadow-sm ring-1 ring-gray-900/5"
            : "text-gray-500 hover:text-gray-900"
        )}
      >
        <FlaskConical className="w-4 h-4 text-blue-500" />
        <span className="hidden sm:inline">Laboratories</span>
        <span className="sm:hidden">Labs</span>
      </button>
    </div>
  );
}
