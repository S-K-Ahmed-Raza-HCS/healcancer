"use client";

import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  BrainCircuit, 
  TrendingUp, 
  AlertCircle, 
  CheckCircle2, 
  ArrowRight,
  Loader2,
  Calendar,
  CloudCheck
} from "lucide-react";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface AnalysisData {
  summary: string;
  riskLevel: number;
  issues: string[];
  improvements: string[];
  stabilityTrend: { date: string; score: number }[];
  nextSteps: string[];
}

export function ReportAnalysis() {
  const [data, setData] = useState<AnalysisData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'trends' | 'improvements'>('overview');
  const [isCached, setIsCached] = useState(false);

  useEffect(() => {
    async function fetchAnalysis() {
      try {
        const res = await fetch('/api/patient/reports-with-analysis');
        const json = await res.json();
        setData(json.analysis);
        setIsCached(json.isCached);
      } catch (e) {
        console.error("Analysis fetch failed", e);
      } finally {
        setLoading(false);
      }
    }
    fetchAnalysis();
  }, []);

  if (loading) {
    return (
      <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm p-8 h-[600px] flex flex-col animate-pulse">
        <div className="w-1/3 h-8 bg-gray-100 rounded-lg mb-6"></div>
        <div className="flex-1 space-y-4">
            <div className="w-full h-32 bg-gray-50 rounded-2xl"></div>
            <div className="grid grid-cols-2 gap-4">
                <div className="h-40 bg-gray-50 rounded-2xl"></div>
                <div className="h-40 bg-gray-50 rounded-2xl"></div>
            </div>
            <div className="w-full h-24 bg-gray-50 rounded-2xl"></div>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
        <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm p-12 text-center">
            <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-6 text-gray-300">
                <BrainCircuit size={32} />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Awaiting Medical Data</h3>
            <p className="text-sm text-gray-500 max-w-sm mx-auto mb-8">Upload your reports and prescriptions to let our AI analyze your health journey.</p>
            <button className="bg-teal-600 text-white px-8 py-3 rounded-xl font-bold text-sm hover:bg-teal-700 transition-all shadow-lg shadow-teal-100">
                Go to Upload
            </button>
        </div>
    );
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BrainCircuit },
    { id: 'trends', label: 'Trends', icon: TrendingUp },
    { id: 'improvements', label: 'Improvements', icon: CheckCircle2 },
  ] as const;

  return (
    <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden flex flex-col h-full min-h-[600px] transition-all duration-500">
      {/* Dynamic Header */}
      <div className="bg-teal-900 p-8 text-white relative overflow-hidden shrink-0">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <Sparkles size={120} />
        </div>
        
        <div className="flex items-center justify-between relative z-10 mb-6">
            <div className="flex items-center gap-3">
                <div className="p-2.5 bg-white/10 rounded-xl backdrop-blur-md">
                    <Sparkles className="text-teal-300 fill-teal-300/20" size={20} />
                </div>
                <div>
                    <h3 className="text-lg font-bold">Health Intelligence</h3>
                    <div className="flex items-center gap-2 mt-0.5">
                        {isCached ? (
                            <span className="flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-teal-400">
                                <CloudCheck size={12} />
                                Optimized Analysis
                            </span>
                        ) : (
                            <span className="flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-emerald-400">
                                <Loader2 size={12} className="animate-spin" />
                                Analyzing New Data...
                            </span>
                        )}
                    </div>
                </div>
            </div>
            <div className="flex flex-col items-end">
                <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Medical Risk</span>
                <span className="text-3xl font-black text-teal-300 leading-none">{data.riskLevel}%</span>
            </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1 bg-black/20 p-1.5 rounded-2xl backdrop-blur-md w-fit">
            {tabs.map((tab) => (
                <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                        "flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all",
                        activeTab === tab.id 
                            ? "bg-white text-teal-900 shadow-lg" 
                            : "text-white/60 hover:text-white hover:bg-white/10"
                    )}
                >
                    <tab.icon size={14} />
                    {tab.label}
                </button>
            ))}
        </div>
      </div>

      {/* Content Area */}
      <div className="p-8 flex-1 overflow-y-auto">
        {activeTab === 'overview' && (
          <div className="space-y-8 animate-in fade-in duration-500">
            {/* AI Summary */}
            <div className="bg-gray-50/50 p-6 rounded-3xl border border-dashed border-gray-200">
                <p className="text-gray-700 leading-relaxed font-medium">
                    {data.summary}
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 {/* Issues */}
                 <div className="space-y-4">
                    <h4 className="flex items-center gap-2 text-sm font-black uppercase tracking-widest text-red-600 px-2">
                        <AlertCircle size={14} />
                        Points of Concern
                    </h4>
                    <div className="space-y-3">
                        {data.issues.map((issue, i) => (
                            <div key={i} className="flex items-start gap-3 p-4 bg-white rounded-2xl border border-gray-100 shadow-sm">
                                <div className="p-1.5 bg-red-50 rounded-lg shrink-0">
                                    <div className="w-1.5 h-1.5 bg-red-500 rounded-full"></div>
                                </div>
                                <span className="text-sm text-gray-700 font-medium">{issue}</span>
                            </div>
                        ))}
                    </div>
                 </div>

                 {/* Next Steps */}
                 <div className="space-y-4">
                    <h4 className="flex items-center gap-2 text-sm font-black uppercase tracking-widest text-teal-600 px-2">
                        <ArrowRight size={14} />
                        Recommended Actions
                    </h4>
                    <div className="space-y-3">
                        {data.nextSteps.map((step, i) => (
                             <div key={i} className="flex items-start gap-3 p-4 bg-white rounded-2xl border border-gray-100 shadow-sm">
                                <div className="p-1.5 bg-teal-50 rounded-lg shrink-0">
                                    <ArrowRight size={12} className="text-teal-600" />
                                </div>
                                <span className="text-sm text-gray-700 font-medium">{step}</span>
                            </div>
                        ))}
                    </div>
                 </div>
            </div>
          </div>
        )}

        {activeTab === 'trends' && (
          <div className="space-y-8 animate-in fade-in duration-500 h-full flex flex-col">
            <div className="flex items-center justify-between mb-4">
                <div className="space-y-1">
                    <h4 className="text-lg font-bold text-gray-900">Health Stability Score</h4>
                    <p className="text-xs text-gray-500 font-medium tracking-tight">AI-calculated trajectory based on clinical markers</p>
                </div>
                <div className="px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-full text-[10px] font-black uppercase tracking-widest border border-emerald-100">
                    Positve Outlook
                </div>
            </div>
            
            <div className="h-[300px] w-full bg-white rounded-3xl p-4">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data.stabilityTrend}>
                        <defs>
                            <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#0d9488" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#0d9488" stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis 
                            dataKey="date" 
                            axisLine={false} 
                            tickLine={false} 
                            tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}}
                            tickFormatter={(str: any) => new Date(str).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                        />
                        <YAxis hide domain={[0, 100]} />
                        <Tooltip 
                            contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontWeight: 700 }}
                        />
                        <Area type="monotone" dataKey="score" stroke="#0d9488" strokeWidth={3} fillOpacity={1} fill="url(#colorScore)" />
                    </AreaChart>
                </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="p-6 bg-teal-50/50 rounded-3xl border border-teal-100 flex items-center justify-between">
                    <div className="space-y-1">
                        <span className="text-[10px] font-black uppercase tracking-widest text-teal-600/70">Highest Stability</span>
                        <p className="text-2xl font-black text-teal-900">92%</p>
                    </div>
                    <TrendingUp className="text-teal-600" size={32} />
                </div>
                <div className="p-6 bg-gray-50 rounded-3xl border border-gray-100 flex items-center justify-between">
                    <div className="space-y-1">
                        <span className="text-[10px] font-black uppercase tracking-widest text-gray-500">Last Measured</span>
                        <p className="text-2xl font-black text-gray-900">Mar 22</p>
                    </div>
                    <Calendar className="text-gray-400" size={32} />
                </div>
            </div>
          </div>
        )}

        {activeTab === 'improvements' && (
          <div className="space-y-6 animate-in fade-in duration-500">
             <div className="grid grid-cols-1 gap-4">
                {data.improvements.map((improvement, i) => (
                    <div key={i} className="group p-6 bg-emerald-50/50 rounded-3xl border border-emerald-100 hover:bg-emerald-50 transition-all flex items-center gap-6">
                        <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm text-emerald-600 shrink-0 group-hover:scale-110 transition-transform">
                            <CheckCircle2 size={24} />
                        </div>
                        <div className="space-y-1">
                            <p className="text-sm font-bold text-gray-900 leading-tight">{improvement}</p>
                            <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600">Clinical Improvement Detected</span>
                        </div>
                    </div>
                ))}
            </div>
          </div>
        )}
      </div>

      <div className="p-6 bg-gray-50 border-t border-gray-100 flex items-center justify-between shrink-0">
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">
                Last Intelligence Update: {new Date().toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
            </p>
            <button className="text-[10px] font-black uppercase tracking-widest text-teal-600 hover:underline">
                Refresh Analysis
            </button>
      </div>
    </div>
  );
}
