"use client";

import React from 'react';
import Link from 'next/link';
import { Activity, Pill, Wallet, HelpingHand, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

const actions = [
  {
    title: "Treatment Journey",
    route: "/patient/journey",
    icon: Activity,
    description: "View your treatment progress",
    color: "teal"
  },
  {
    title: "Medicines",
    route: "/patient/medicines",
    icon: Pill,
    description: "Track medicines & reminders",
    color: "blue"
  },
  {
    title: "Cost Navigator",
    route: "/patient/costs",
    icon: Wallet,
    description: "Understand treatment expenses",
    color: "purple"
  },
  {
    title: "Support & Help",
    route: "/patient/support",
    icon: HelpingHand,
    description: "Schemes, hospitals & assistance",
    color: "orange"
  }
];

export function PrimaryActionsGrid() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-1000">
      {actions.map((action, idx) => (
        <Link 
          key={idx} 
          href={action.route}
          className="group block p-6 bg-white rounded-[2.5rem] border border-gray-100 shadow-sm hover:shadow-xl hover:shadow-gray-200/50 hover:-translate-y-1 transition-all duration-300"
        >
          <div className={cn(
            "h-14 w-14 rounded-2xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110 duration-300",
            action.color === "teal" && "bg-teal-50 text-teal-600",
            action.color === "blue" && "bg-blue-50 text-blue-600",
            action.color === "purple" && "bg-purple-50 text-purple-600",
            action.color === "orange" && "bg-orange-50 text-orange-600",
          )}>
            <action.icon size={28} />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2 truncate">
            {action.title}
          </h3>
          <p className="text-sm font-medium text-gray-400 mb-4 h-10 overflow-hidden">
            {action.description}
          </p>
          <div className="flex items-center gap-2 text-sm font-bold opacity-0 group-hover:opacity-100 transition-opacity">
            <span>Explore Now</span>
            <ArrowRight size={16} />
          </div>
        </Link>
      ))}
    </div>
  );
}
