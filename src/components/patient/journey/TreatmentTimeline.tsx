"use client";

import React from "react";
import { JourneyEvent } from "@/lib/schemas/journey";
import { format, isSameDay } from "date-fns";
import { 
  FileText, 
  Pill, 
  Stethoscope, 
  ActivitySquare, 
  ClipboardCheck, 
  CheckCircle2, 
  Clock 
} from "lucide-react";
import { motion } from "framer-motion";

interface TreatmentTimelineProps {
  events: JourneyEvent[];
  selectedDate: Date | null;
}

export default function TreatmentTimeline({ events, selectedDate }: TreatmentTimelineProps) {
  // Filter events by selected date if one is selected
  const displayEvents = selectedDate 
    ? events.filter(e => isSameDay(new Date(e.date), selectedDate))
    : events;

  if (displayEvents.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 bg-white rounded-2xl border border-slate-100 shadow-sm">
        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
          <Clock className="w-8 h-8 text-slate-300" />
        </div>
        <h3 className="text-lg font-medium text-slate-700">No activities found</h3>
        <p className="text-sm text-slate-400 mt-1">
          {selectedDate ? "No events scheduled for this date." : "Your journey timeline is currently empty."}
        </p>
      </div>
    );
  }

  const getIcon = (type: string) => {
    switch (type) {
      case "report": return <FileText className="w-5 h-5 text-blue-500" />;
      case "medicine": return <Pill className="w-5 h-5 text-emerald-500" />;
      case "consultation": return <Stethoscope className="w-5 h-5 text-purple-500" />;
      case "test": return <ActivitySquare className="w-5 h-5 text-amber-500" />;
      case "assessment": return <ClipboardCheck className="w-5 h-5 text-rose-500" />;
      default: return <CheckCircle2 className="w-5 h-5 text-slate-500" />;
    }
  };

  const getBgColor = (type: string) => {
    switch (type) {
      case "report": return "bg-blue-50 border-blue-100";
      case "medicine": return "bg-emerald-50 border-emerald-100";
      case "consultation": return "bg-purple-50 border-purple-100";
      case "test": return "bg-amber-50 border-amber-100";
      case "assessment": return "bg-rose-50 border-rose-100";
      default: return "bg-slate-50 border-slate-100";
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 md:p-8">
      <h3 className="text-xl font-bold text-slate-800 mb-6">Treatment Timeline</h3>
      <div className="relative border-l-2 border-slate-100 ml-4 md:ml-6 space-y-8">
        {displayEvents.map((event, index) => (
          <motion.div 
            key={event.id}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="relative pl-8 md:pl-10"
          >
            {/* Timeline Dot */}
            <div className={`absolute -left-[21px] md:-left-[25px] flex items-center justify-center w-10 h-10 md:w-12 md:h-12 rounded-full border-2 bg-white shadow-sm shadow-slate-200/50 ${getBgColor(event.type)}`}>
              {getIcon(event.type)}
            </div>

            <div className="bg-slate-50/50 rounded-xl p-5 border border-slate-100 hover:shadow-md hover:border-blue-100 transition-all">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-2">
                <h4 className="font-semibold text-slate-800 text-lg">
                  {event.title}
                </h4>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-slate-500 bg-white px-2.5 py-1 rounded-md border border-slate-200 shadow-sm">
                    {format(new Date(event.date), "MMM d, yyyy - h:mm a")}
                  </span>
                  <span className={`text-xs font-semibold px-2 py-1 rounded-md uppercase tracking-wide ${
                    event.status === "completed" 
                      ? "bg-emerald-100 text-emerald-700" 
                      : "bg-amber-100 text-amber-700"
                  }`}>
                    {event.status}
                  </span>
                </div>
              </div>

              {event.description && (
                <p className="text-sm text-slate-600 leading-relaxed mt-2">
                  {event.description}
                </p>
              )}

              {event.healthScore !== undefined && (
                <div className="mt-4 flex items-center gap-2">
                  <div className="flex-1 max-w-[200px] h-2 bg-slate-200 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${event.healthScore}%` }}
                      transition={{ duration: 1, delay: 0.5 }}
                      className={`h-full ${event.healthScore > 75 ? "bg-emerald-500" : event.healthScore > 45 ? "bg-amber-500" : "bg-rose-500"}`}
                    />
                  </div>
                  <span className="text-xs font-medium text-slate-500">
                    Score: {Math.round(event.healthScore)}
                  </span>
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
