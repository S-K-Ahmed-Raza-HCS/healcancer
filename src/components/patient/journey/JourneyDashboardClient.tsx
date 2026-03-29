"use client";

import React, { useState, useMemo } from "react";
import { JourneyEvent, Milestone } from "@/lib/schemas/journey";
import { isAfter, subDays, subMonths, subYears } from "date-fns";
import dynamic from "next/dynamic";

import JourneyCalendar from "./JourneyCalendar";
import TreatmentTimeline from "./TreatmentTimeline";
import TimeFilterTabs, { TimeFilter } from "./TimeFilterTabs";
import TreatmentProgressTimeline from "./TreatmentProgressTimeline";

// Lazy load the graph since recharts is heavy
const ProgressGraph = dynamic(() => import("./ProgressGraph"), { 
  ssr: false, 
  loading: () => <div className="h-[300px] w-full bg-slate-50 animate-pulse rounded-2xl" />
});

interface JourneyDashboardClientProps {
  initialEvents: JourneyEvent[];
  initialMilestones: Milestone[];
}

export default function JourneyDashboardClient({ initialEvents, initialMilestones }: JourneyDashboardClientProps) {
  const [activeFilter, setActiveFilter] = useState<TimeFilter>("6m");
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  // Filter events by time range
  const filteredEvents = useMemo(() => {
    const now = new Date();
    let cutoff = new Date(0); // default to all time if something goes wrong

    switch (activeFilter) {
      case "24h": cutoff = subDays(now, 1); break;
      case "7d": cutoff = subDays(now, 7); break;
      case "30d": cutoff = subDays(now, 30); break;
      case "3m": cutoff = subMonths(now, 3); break;
      case "6m": cutoff = subMonths(now, 6); break;
      case "1y": cutoff = subYears(now, 1); break;
    }

    return initialEvents.filter(e => isAfter(new Date(e.date), cutoff) || new Date(e.date).getTime() > cutoff.getTime());
  }, [initialEvents, activeFilter]);

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Top Banner Progress Timeline */}
      <TreatmentProgressTimeline milestones={initialMilestones} />

      {/* Header & Filters */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mt-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 tracking-tight">Treatment Journey</h1>
          <p className="text-slate-500 mt-1">Interactive overview of your medical timeline and health progress.</p>
        </div>
        <TimeFilterTabs activeFilter={activeFilter} onFilterChange={setActiveFilter} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (Calendar & Graph) */}
        <div className="lg:col-span-7 space-y-6">
          <JourneyCalendar 
            events={filteredEvents} 
            selectedDate={selectedDate} 
            onSelectDate={setSelectedDate} 
          />
          <ProgressGraph events={filteredEvents} />
        </div>

        {/* Right Column (Timeline) */}
        <div className="lg:col-span-5">
          <TreatmentTimeline 
            events={filteredEvents} 
            selectedDate={selectedDate} 
          />
        </div>
      </div>
    </div>
  );
}
