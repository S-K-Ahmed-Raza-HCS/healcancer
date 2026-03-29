"use client";

import React, { useMemo } from "react";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  ReferenceArea
} from "recharts";
import { JourneyEvent } from "@/lib/schemas/journey";
import { format, parseISO } from "date-fns";

interface ProgressGraphProps {
  events: JourneyEvent[];
}

export default function ProgressGraph({ events }: ProgressGraphProps) {
  const chartData = useMemo(() => {
    // We want to graph health scores over time, so we need chronological order
    // But our events default sort is desc. So we reverse it for the chart.
    const sortedEvents = [...events].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    // Keep events that have a defined health score
    return sortedEvents
      .filter((e) => e.healthScore !== undefined)
      .map((e) => ({
        date: parseISO(e.date),
        displayDate: format(parseISO(e.date), "MMM d"),
        score: Math.round(e.healthScore as number),
        type: e.type,
      }));
  }, [events]);

  if (chartData.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8 flex items-center justify-center min-h-[300px]">
        <p className="text-slate-400">Not enough data to calculate progress graph.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 md:p-8">
      <div className="mb-6">
        <h3 className="text-xl font-bold text-slate-800">Health Progression Score</h3>
        <p className="text-sm text-slate-500">
          Tracking your overall algorithmic health and recovery score.
        </p>
      </div>

      <div className="w-full h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="scoreGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1} />
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
            <XAxis 
              dataKey="displayDate" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fontSize: 12, fill: "#64748b" }}
              dy={10} 
            />
            <YAxis 
              domain={[0, 100]} 
              axisLine={false} 
              tickLine={false} 
              tick={{ fontSize: 12, fill: "#64748b" }} 
            />
            <Tooltip 
              contentStyle={{ 
                borderRadius: '12px', 
                border: '1px solid #e2e8f0',
                boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)'
              }}
              labelStyle={{ fontWeight: 600, color: '#1e293b', marginBottom: '4px' }}
            />
            <ReferenceArea y1={0} y2={45} fill="#fecdd3" fillOpacity={0.2} />
            <ReferenceArea y1={45} y2={75} fill="#fef3c7" fillOpacity={0.2} />
            <ReferenceArea y1={75} y2={100} fill="#d1fae5" fillOpacity={0.2} />

            <Line 
              type="monotone" 
              dataKey="score" 
              stroke="#3b82f6" 
              strokeWidth={3}
              activeDot={{ r: 6, strokeWidth: 0, fill: '#2563eb' }}
              dot={{ r: 4, fill: '#3b82f6', strokeWidth: 2, stroke: '#ffffff' }}
              animationDuration={1500}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
