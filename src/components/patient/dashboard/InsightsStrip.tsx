"use client";

import React from 'react';
import { Calendar, Pill, AlertTriangle, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface InsightsStripProps {
  data: {
    nextAppointment: string | null;
    nextMedicine: string | null;
    urgentAlert: string | null;
  };
}

export function InsightsStrip({ data }: InsightsStripProps) {
  const insights = ([
    data.urgentAlert && {
      type: 'urgent',
      title: 'Action Required',
      value: data.urgentAlert,
      icon: AlertTriangle,
      color: 'red'
    },
    data.nextAppointment && {
      type: 'appointment',
      title: 'Next Appointment',
      value: new Date(data.nextAppointment).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      }),
      icon: Calendar,
      color: 'teal'
    },
    data.nextMedicine && {
      type: 'medicine',
      title: 'Next Medication',
      value: data.nextMedicine,
      icon: Pill,
      color: 'blue'
    }
  ].filter((item): item is NonNullable<typeof item> => !!item) as any[]).slice(0, 2);

  if (insights.length === 0) return null;

  return (
    <div className="bg-white/50 backdrop-blur-sm border border-white/40 p-4 rounded-3xl animate-in fade-in slide-in-from-bottom-2 duration-1000">
      <div className="flex flex-wrap gap-4 items-center justify-center sm:justify-start">
        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-2 pr-4 border-r border-gray-100">
          Critical Insights
        </span>
        {insights.map((insight, idx) => (
          <div 
            key={idx} 
            className="flex items-center gap-3 px-6 py-2 bg-white rounded-2xl border border-gray-50 shadow-sm"
          >
            <div className={cn(
              "p-2 rounded-xl",
              insight.color === 'red' && "bg-red-50 text-red-600",
              insight.color === 'teal' && "bg-teal-50 text-teal-600",
              insight.color === 'blue' && "bg-blue-50 text-blue-600",
            )}>
              <insight.icon size={18} />
            </div>
            <div>
              <p className="text-[10px] font-bold text-gray-400 leading-none mb-1">{insight.title}</p>
              <p className="text-sm font-bold text-gray-900 leading-none">{insight.value}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
