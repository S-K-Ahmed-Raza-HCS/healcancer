"use client";

import React, { useState } from "react";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { JourneyEvent } from "@/lib/schemas/journey";
import { motion, AnimatePresence } from "framer-motion";

interface JourneyCalendarProps {
  events: JourneyEvent[];
  selectedDate: Date | null;
  onSelectDate: (date: Date | null) => void;
}

export default function JourneyCalendar({ events, selectedDate, onSelectDate }: JourneyCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const daysInMonth = eachDayOfInterval({
    start: startOfMonth(currentMonth),
    end: endOfMonth(currentMonth),
  });

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

  // Determine what each day contains
  const getDayEvents = (day: Date) => {
    return events.filter((e) => isSameDay(new Date(e.date), day));
  };

  const getEventDotColor = (type: string) => {
    switch (type) {
      case "report":
        return "bg-blue-400";
      case "medicine":
        return "bg-emerald-400";
      case "consultation":
        return "bg-purple-400";
      case "test":
        return "bg-amber-400";
      case "assessment":
        return "bg-rose-400";
      default:
        return "bg-slate-400";
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-slate-800">
          {format(currentMonth, "MMMM yyyy")}
        </h3>
        <div className="flex gap-2">
          <button
            onClick={prevMonth}
            className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-600"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={nextMonth}
            className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-600"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2 mb-2">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
          <div key={day} className="text-center text-xs font-medium text-slate-400 py-2">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-2">
        {/* Placeholder for days before start of month */}
        {Array.from({ length: startOfMonth(currentMonth).getDay() }).map((_, i) => (
          <div key={`empty-${i}`} className="h-12" />
        ))}

        <AnimatePresence mode="popLayout">
          {daysInMonth.map((day) => {
            const dayEvents = getDayEvents(day);
            const isSelected = selectedDate && isSameDay(day, selectedDate);
            const isToday = isSameDay(day, new Date());

            return (
              <motion.button
                key={day.toISOString()}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                onClick={() => onSelectDate(isSelected ? null : day)}
                className={`relative h-12 rounded-xl flex flex-col items-center justify-center transition-all ${
                  isSelected
                    ? "bg-blue-600 text-white shadow-md shadow-blue-200"
                    : "hover:bg-slate-50 text-slate-700"
                } ${isToday && !isSelected ? "ring-2 ring-blue-100 font-bold" : ""}`}
              >
                <span className="text-sm">{format(day, "d")}</span>
                
                {/* Event Dots */}
                <div className="flex gap-1 mt-1 absolute bottom-2">
                  {dayEvents.slice(0, 3).map((e, index) => (
                    <div
                      key={e.id || index}
                      className={`w-1.5 h-1.5 rounded-full ${getEventDotColor(e.type)}`}
                    />
                  ))}
                  {dayEvents.length > 3 && (
                    <div className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                  )}
                </div>
              </motion.button>
            );
          })}
        </AnimatePresence>
      </div>

      <div className="mt-8 pt-6 border-t border-slate-100 flex flex-wrap gap-4 text-xs text-slate-500 justify-center">
        <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-blue-400"></div>Report</div>
        <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-emerald-400"></div>Medicine</div>
        <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-purple-400"></div>Consultation</div>
        <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-amber-400"></div>Test</div>
        <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-rose-400"></div>Assessment</div>
      </div>
    </div>
  );
}
