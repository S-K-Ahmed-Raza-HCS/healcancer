"use client";

import React from 'react';
import { Calendar, ArrowRight, CreditCard, Pill, AlertCircle, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DashboardCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  actionText: string;
  variant: 'teal' | 'blue' | 'purple';
  items?: string[];
}

function InsightCard({ title, description, icon, actionText, variant, items }: DashboardCardProps) {
  const variants = {
    teal: "bg-teal-50 border-teal-100 text-teal-700 hover:border-teal-300",
    blue: "bg-blue-50 border-blue-100 text-blue-700 hover:border-blue-300",
    purple: "bg-purple-50 border-purple-100 text-purple-700 hover:border-purple-300",
  };

  const iconVariants = {
    teal: "bg-teal-500",
    blue: "bg-blue-500",
    purple: "bg-purple-500",
  };

  return (
    <div className={cn(
      "p-6 rounded-3xl border transition-all duration-300 group cursor-pointer relative overflow-hidden",
      variants[variant]
    )}>
      <div className="relative z-10 flex flex-col h-full">
        <div className="flex items-start justify-between mb-4">
          <div className={cn("p-3 rounded-2xl text-white shadow-lg", iconVariants[variant])}>
            {icon}
          </div>
          <span className="text-xs font-bold uppercase tracking-wider opacity-60">Insight</span>
        </div>
        
        <h3 className="text-xl font-bold mb-2 text-gray-900">{title}</h3>
        <p className="text-sm text-gray-600 mb-4 flex-1">{description}</p>
        
        {items && items.length > 0 && (
          <div className="space-y-2 mb-6">
            {items.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2 text-xs font-semibold bg-white/50 backdrop-blur-sm p-2 rounded-lg border border-white/50">
                <Clock size={14} className="opacity-60" />
                {item}
              </div>
            ))}
          </div>
        )}

        <div className="flex items-center gap-2 font-bold text-sm mt-auto">
          {actionText}
          <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
        </div>
      </div>

      {/* Background Decoration */}
      <div className={cn(
        "absolute -bottom-10 -right-10 w-40 h-40 rounded-full blur-3xl opacity-20",
        iconVariants[variant]
      )}></div>
    </div>
  );
}

export function DashboardCards() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      <InsightCard
        variant="teal"
        title="Next Step"
        description="Based on your last risk assessment and oncologist advice."
        icon={<Calendar size={24} />}
        actionText="Schedule Appointment"
        items={["Biopsy - Thursday, 10 AM", "Oncologist Consult - Monday"]}
      />
      
      <InsightCard
        variant="blue"
        title="Next Cost"
        description="Upcoming medical expenses and insurance estimates."
        icon={<CreditCard size={24} />}
        actionText="View Billing Details"
        items={["MRI Scan - ₹5,000", "Blood Test - ₹1,200"]}
      />

      <InsightCard
        variant="purple"
        title="Next Medicine"
        description="Your personalized medication schedule for today."
        icon={<Pill size={24} />}
        actionText="Manage Medicines"
        items={["Paracetamol - 500mg (2x)", "Chemotherapy Cycle - Day 4"]}
      />
    </div>
  );
}
