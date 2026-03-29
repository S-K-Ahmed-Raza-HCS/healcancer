"use client";

import React from "react";
import { motion } from "framer-motion";
import { Milestone } from "@/lib/schemas/journey";
import { 
  ClipboardCheck, 
  Stethoscope, 
  Pill, 
  FileText, 
  ActivitySquare, 
  HeartPulse 
} from "lucide-react";

interface TreatmentProgressTimelineProps {
  milestones: Milestone[];
}

export default function TreatmentProgressTimeline({ milestones }: TreatmentProgressTimelineProps) {
  // Graceful fallback for skeleton loading/no data matching.
  // We use exactly 6 cards as specified.
  const displayMilestones = milestones?.length === 6 ? milestones : fallbackMilestones;

  const getIcon = (id: string, colorClass: string, status: string) => {
    const defaultClasses = `w-6 h-6 mx-auto mb-2 transition-colors duration-500 ${status === 'upcoming' ? 'text-slate-300' : colorClass.replace('text-', 'text-')}`;
    switch (id) {
      case "assessment": return <ClipboardCheck className={defaultClasses} />;
      case "consultation": return <Stethoscope className={defaultClasses} />;
      case "treatment": return <Pill className={defaultClasses} />;
      case "reports": return <FileText className={defaultClasses} />;
      case "monitoring": return <ActivitySquare className={defaultClasses} />;
      case "recovery": return <HeartPulse className={defaultClasses} />;
      default: return <ClipboardCheck className={defaultClasses} />;
    }
  };

  const getDotColor = (status: string, colorClass: string) => {
    if (status === "completed") return colorClass.replace('text-', 'bg-');
    if (status === "active") return "bg-slate-800 ring-4 ring-slate-200";
    return "bg-slate-200";
  };

  return (
    <div className="w-full mb-8">
      {/* Visual Timeline Bar */}
      <div className="hidden lg:block relative w-full h-8 mb-4 px-12">
        <div className="absolute top-1/2 left-0 right-0 h-[2px] bg-slate-200 -translate-y-1/2 rounded-full" />
        
        <div className="relative z-10 flex justify-between items-center w-full h-full">
          {displayMilestones.map((m) => (
            <motion.div 
              key={`dot-${m.id}`}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className={`w-4 h-4 rounded-full border-2 border-white shadow-sm z-20 ${getDotColor(m.status, m.color)}`} 
            />
          ))}
        </div>
      </div>

      {/* Grid of UI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {displayMilestones.map((m, i) => (
          <motion.div
            key={m.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className={`rounded-xl border shadow-sm p-4 text-center bg-white transition-all duration-300 ${
              m.status === 'active' 
                ? 'border-slate-800 ring-1 ring-slate-800 shadow-md' 
                : m.status === 'upcoming'
                ? 'opacity-60 grayscale-[0.2]'
                : 'border-slate-200'
            }`}
          >
            {getIcon(m.id, m.color, m.status)}
            
            <h4 className={`text-sm tracking-tight font-bold mb-1 ${m.status === 'upcoming' ? 'text-slate-400' : 'text-slate-800'}`}>
              {m.title}
            </h4>
            
            <p className="text-[10px] text-slate-500 uppercase tracking-wider mb-3 leading-tight min-h-[24px]">
              {m.description}
            </p>

            <div className="flex items-center justify-between text-xs font-semibold mb-1.5 px-1">
              <span className={m.status === 'upcoming' ? 'text-slate-400' : m.color}>
                {m.percentage}%
              </span>
              <span className="text-slate-400 uppercase text-[9px] tracking-wider">
                {m.status}
              </span>
            </div>

            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${m.percentage}%` }}
                transition={{ duration: 1.2, delay: 0.2 + (i * 0.1), ease: "easeOut" }}
                className={`h-full rounded-full ${m.status === 'active' ? 'bg-slate-800' : m.color.replace('text-', 'bg-')}`} 
              />
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

const fallbackMilestones: Milestone[] = [
  { id: "assessment", title: "Assessment", description: "Risk profiling", percentage: 0, status: "upcoming", color: "text-blue-500" },
  { id: "consultation", title: "Consultation", description: "Doctor connect", percentage: 0, status: "upcoming", color: "text-emerald-500" },
  { id: "treatment", title: "Treatment", description: "Medical protocol", percentage: 0, status: "upcoming", color: "text-purple-500" },
  { id: "reports", title: "Reports", description: "Diagnostics", percentage: 0, status: "upcoming", color: "text-amber-500" },
  { id: "monitoring", title: "Monitoring", description: "AI tracking", percentage: 0, status: "upcoming", color: "text-rose-500" },
  { id: "recovery", title: "Recovery", description: "Stabilization", percentage: 0, status: "upcoming", color: "text-indigo-500" }
];
