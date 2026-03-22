"use client";

import React, { useState } from 'react';
import { 
  format, 
  addMonths, 
  subMonths, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  isSameMonth, 
  isSameDay, 
  addDays, 
  eachDayOfInterval,
  isToday
} from 'date-fns';
import { ChevronLeft, ChevronRight, FileText, Activity, AlertCircle, Loader2 } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface MedicalEvent {
  id: string;
  date: string | Date;
  title: string;
  type: 'report' | 'risk_assessment' | 'critical';
  status?: string;
}

interface MedicalCalendarProps {
  events?: MedicalEvent[];
  onSelectEvent?: (event: MedicalEvent) => void;
}

export function MedicalCalendar({ events: initialEvents, onSelectEvent }: MedicalCalendarProps) {
  const [events, setEvents] = useState<MedicalEvent[]>(initialEvents || []);
  const [loading, setLoading] = useState(!initialEvents);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());

  React.useEffect(() => {
    if (!initialEvents) {
      async function fetchEvents() {
        try {
          const res = await fetch('/api/patient/reports-with-analysis');
          const json = await res.json();
          setEvents(json.events || []);
        } catch (e) {
          console.error("Failed to fetch events", e);
        } finally {
          setLoading(false);
        }
      }
      fetchEvents();
    }
  }, [initialEvents]);

  if (loading) {
    return (
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-8 h-[400px] flex items-center justify-center animate-pulse">
        <div className="flex flex-col items-center gap-4">
            <Loader2 className="text-teal-500 animate-spin" size={40} />
            <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">Loading Timeline...</p>
        </div>
      </div>
    );
  }

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const days = eachDayOfInterval({ start: startDate, end: endDate });

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

  const getDayEvents = (day: Date) => {
    return events.filter(event => isSameDay(new Date(event.date), day));
  };

  const getEventColor = (type: string) => {
    switch (type) {
      case 'report': return 'bg-emerald-500';
      case 'risk_assessment': return 'bg-orange-500';
      case 'critical': return 'bg-red-500';
      default: return 'bg-blue-500';
    }
  };

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'report': return <FileText size={10} className="text-white" />;
      case 'risk_assessment': return <Activity size={10} className="text-white" />;
      case 'critical': return <AlertCircle size={10} className="text-white" />;
      default: return null;
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Calendar Header */}
      <div className="p-6 border-b border-gray-50 flex items-center justify-between bg-gray-50/50">
        <div>
          <h3 className="text-xl font-bold text-gray-900">{format(currentMonth, 'MMMM yyyy')}</h3>
          <p className="text-xs text-gray-500 font-medium mt-0.5">Medical Timeline</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={prevMonth}
            className="p-2 hover:bg-white rounded-xl border border-transparent hover:border-gray-200 transition-all text-gray-600 shadow-sm"
          >
            <ChevronLeft size={20} />
          </button>
          <button 
            onClick={nextMonth}
            className="p-2 hover:bg-white rounded-xl border border-transparent hover:border-gray-200 transition-all text-gray-600 shadow-sm"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      {/* Days Header */}
      <div className="grid grid-cols-7 border-b border-gray-50">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div key={day} className="py-3 text-center text-[10px] font-bold text-gray-400 uppercase tracking-wider">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 auto-rows-fr">
        {days.map((day, idx) => {
          const dayEvents = getDayEvents(day);
          const isSelected = isSameDay(day, selectedDate);
          const isCurrentMonth = isSameMonth(day, monthStart);
          const isTodayDate = isToday(day);

          return (
            <div 
              key={day.toString()} 
              className={cn(
                "min-h-[80px] md:min-h-[100px] p-2 border-r border-b border-gray-50 relative group transition-colors",
                !isCurrentMonth ? "bg-gray-50/30" : "hover:bg-teal-50/30",
                isSelected && "bg-teal-50/50"
              )}
              onClick={() => setSelectedDate(day)}
            >
              <span className={cn(
                "text-xs font-bold w-6 h-6 flex items-center justify-center rounded-lg transition-all",
                !isCurrentMonth ? "text-gray-300" : "text-gray-700",
                isTodayDate ? "bg-teal-600 text-white shadow-md shadow-teal-200" : "",
                isSelected && !isTodayDate ? "bg-teal-100 text-teal-700" : ""
              )}>
                {format(day, 'd')}
              </span>

              {/* Event Markers */}
              <div className="mt-2 space-y-1">
                {dayEvents.map(event => (
                  <button
                    key={event.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectEvent?.(event);
                    }}
                    className={cn(
                      "w-full flex items-center gap-1.5 p-1 rounded-md text-[9px] font-bold text-white transition-all hover:scale-[1.02] shadow-sm",
                      getEventColor(event.type)
                    )}
                  >
                    <div className="shrink-0">{getEventIcon(event.type)}</div>
                    <span className="truncate">{event.title}</span>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="p-4 bg-gray-50/50 border-t border-gray-50 flex flex-wrap gap-4 justify-center">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-emerald-500 shadow-sm"></div>
          <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wide">Report</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-orange-500 shadow-sm"></div>
          <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wide">Assessment</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-red-500 shadow-sm"></div>
          <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wide">Critical</span>
        </div>
      </div>
    </div>
  );
}
