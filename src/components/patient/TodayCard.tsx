"use client";

import React from 'react';
import { 
  LucideIcon, 
  ArrowRight, 
  AlertCircle, 
  Clock, 
  Calendar, 
  Pill, 
  Activity, 
  Bell, 
  IndianRupee, 
  AlertTriangle 
} from 'lucide-react';
import { cn } from '@/lib/utils';

const iconMap = {
  calendar: Calendar,
  pill: Pill,
  activity: Activity,
  bell: Bell,
  rupee: IndianRupee,
  alert: AlertTriangle,
};

interface TodayCardProps {
  title: string;
  value: string;
  description?: string;
  iconName: keyof typeof iconMap;
  priority: 'critical' | 'high' | 'medium' | 'normal';
  actionText?: string;
  actionHref?: string;
}

export function TodayCard({
  title,
  value,
  description,
  iconName,
  priority,
  actionText,
  actionHref
}: TodayCardProps) {
  const Icon = iconMap[iconName] || Activity;
  const priorityStyles = {
    critical: "bg-red-50 border-red-100 text-red-700",
    high: "bg-orange-50 border-orange-100 text-orange-700",
    medium: "bg-blue-50 border-blue-100 text-blue-700",
    normal: "bg-gray-50 border-gray-100 text-gray-700",
  };

  const iconBgStyles = {
    critical: "bg-red-500",
    high: "bg-orange-500",
    medium: "bg-blue-500",
    normal: "bg-gray-500",
  };

  return (
    <div className={cn(
      "p-5 rounded-3xl border transition-all duration-300 group hover:shadow-md h-full flex flex-col",
      priorityStyles[priority]
    )}>
      <div className="flex items-start justify-between mb-4">
        <div className={cn("p-2.5 rounded-2xl text-white shadow-sm", iconBgStyles[priority])}>
          <Icon size={20} />
        </div>
        {priority === 'critical' && (
          <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest bg-red-100 px-2 py-1 rounded-full text-red-600 animate-pulse">
            <AlertCircle size={12} />
            Urgent
          </span>
        )}
      </div>

      <div className="flex-1">
        <h4 className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1">{title}</h4>
        <p className="text-gray-900 text-lg font-bold leading-tight mb-1">{value}</p>
        {description && (
          <p className="text-gray-500 text-xs font-medium leading-relaxed">{description}</p>
        )}
      </div>

      {(actionText || actionHref) && (
        <div className="mt-4 pt-4 border-t border-black/5 flex items-center justify-between group/action cursor-pointer">
          <span className="text-xs font-bold">{actionText || "View Details"}</span>
          <ArrowRight size={14} className="group-hover/action:translate-x-1 transition-transform" />
        </div>
      )}
    </div>
  );
}
