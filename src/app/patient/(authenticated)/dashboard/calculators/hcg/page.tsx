"use client";

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Info, 
  RefreshCw, 
  TrendingUp,
  Clock, 
  AlertCircle,
  CalendarDays,
  Plus,
  Trash2,
  LineChart as LineChartIcon,
  CheckCircle2,
  AlertTriangle,
  Activity
} from 'lucide-react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { format, differenceInHours, parseISO } from 'date-fns';
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';

const hcgSchema = z.object({
  readings: z.array(z.object({
    value: z.coerce.number().positive("Value must be positive"),
    dateTime: z.string().min(1, "Date/Time is required"),
  })).min(2, "At least 2 readings are required to calculate trend"),
});

type HcgFormData = z.infer<typeof hcgSchema>;

export default function HcgCalculatorPage() {
  const [results, setResults] = useState<{
    doublingTime: number;
    growth48h: number;
    assessment: string;
    trend: 'increasing' | 'slow' | 'abnormal';
    chartData: any[];
  } | null>(null);

  const { register, control, handleSubmit, formState: { errors, isSubmitting } } = useForm<HcgFormData>({
    resolver: zodResolver(hcgSchema) as any,
    defaultValues: {
      readings: [
        { value: 500, dateTime: format(new Date(Date.now() - 48 * 3600000), "yyyy-MM-dd'T'HH:mm") },
        { value: 1200, dateTime: format(new Date(), "yyyy-MM-dd'T'HH:mm") },
      ],
    }
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "readings",
  });

  const onSubmit = (data: HcgFormData) => {
    // Sort readings by date
    const sorted = [...data.readings].sort((a, b) => 
        new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime()
    );

    const r1 = sorted[0];
    const r2 = sorted[sorted.length - 1];

    const hoursDiff = differenceInHours(parseISO(r2.dateTime), parseISO(r1.dateTime));
    
    if (hoursDiff < 12) {
        alert("Readings should be at least 12 hours apart for accuracy.");
        return;
    }

    // Doubling Time = (t2 - t1) * ln(2) / ln(hCG2 / hCG1)
    const doublingTime = hoursDiff * Math.log(2) / Math.log(r2.value / r1.value);
    
    // 48h Growth Rate = (exp(ln(2) * 48 / DoublingTime) - 1) * 100
    const growth48h = (Math.exp(Math.log(2) * 48 / doublingTime) - 1) * 100;

    let assessment = "Normal doubling time (48-72h).";
    let trend: 'increasing' | 'slow' | 'abnormal' = 'increasing';

    if (r2.value < r1.value) {
        assessment = "CRITICAL: hCG levels are decreasing. Please consult your doctor immediately.";
        trend = 'abnormal';
    } else if (doublingTime > 72) {
        assessment = "Slower than typical doubling time (>72h). Monitor closely.";
        trend = 'slow';
    } else if (doublingTime < 30) {
        assessment = "Very fast doubling time. This is common in early pregnancy but can vary.";
    }

    setResults({
      doublingTime: isFinite(doublingTime) ? doublingTime : 0,
      growth48h: isFinite(growth48h) ? growth48h : 0,
      assessment,
      trend,
      chartData: sorted.map(r => ({
        time: format(parseISO(r.dateTime), "MMM dd, HH:mm"),
        hcg: r.value
      }))
    });
  };

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto">
      <Link 
        href="/patient/dashboard/calculators"
        className="flex items-center text-sm text-slate-500 hover:text-red-600 mb-8 transition-colors group w-fit"
      >
        <ArrowLeft size={18} className="mr-2 group-hover:-translate-x-1 transition-transform" />
        Back to Calculators
      </Link>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Form Section */}
        <div className="flex-1">
          <Card className="p-6 md:p-8 rounded-[2rem] border-red-100 shadow-xl shadow-red-500/5 bg-white overflow-hidden relative">
            <div className="absolute top-0 right-0 p-8 opacity-5">
              <TrendingUp size={120} className="text-red-600" />
            </div>
            
            <div className="relative">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-12 h-12 rounded-2xl bg-red-50 flex items-center justify-center text-red-600">
                  <Activity size={24} />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">hCG Analytics</h2>
                  <p className="text-slate-500 text-sm">Analyze hormone progression</p>
                </div>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-3">
                  {fields.map((field, index) => (
                    <div key={field.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col md:flex-row gap-4 items-end animate-in fade-in slide-in-from-right-2 duration-300">
                      <div className="flex-1 space-y-1 w-full">
                        <label className="text-[10px] font-black uppercase text-slate-400 ml-1">hCG Value (mIU/mL)</label>
                        <Input 
                          type="number"
                          {...register(`readings.${index}.value` as const)}
                          className="h-10 rounded-xl border-slate-200 focus:border-red-300 focus:ring-red-100 bg-white"
                        />
                      </div>
                      <div className="flex-1 space-y-1 w-full">
                        <label className="text-[10px] font-black uppercase text-slate-400 ml-1">Date & Time</label>
                        <Input 
                          type="datetime-local"
                          {...register(`readings.${index}.dateTime` as const)}
                          className="h-10 rounded-xl border-slate-200 focus:border-red-300 focus:ring-red-100 bg-white"
                        />
                      </div>
                      {fields.length > 2 && (
                        <Button 
                          type="button" 
                          variant="ghost" 
                          onClick={() => remove(index)}
                          className="h-10 w-10 p-0 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl shrink-0"
                        >
                          <Trash2 size={18} />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>

                <Button 
                    type="button"
                    variant="outline"
                    onClick={() => append({ value: 0, dateTime: format(new Date(), "yyyy-MM-dd'T'HH:mm") })}
                    className="w-full h-12 rounded-xl border-dashed border-2 border-slate-200 text-slate-500 hover:border-red-200 hover:text-red-600 transition-all gap-2"
                >
                    <Plus size={16} /> Add Another Reading
                </Button>

                <Button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="w-full h-14 rounded-2xl bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 text-white font-bold text-lg shadow-lg shadow-red-200 transition-all active:scale-[0.98]"
                >
                  {isSubmitting ? <RefreshCw className="animate-spin mr-2" /> : "Analyze Progression"}
                </Button>
              </form>
            </div>
          </Card>

          <div className="mt-8 p-4 bg-red-50/50 rounded-2xl border border-red-100 flex gap-3">
            <Info className="text-red-500 shrink-0 mt-0.5" size={18} />
            <p className="text-xs text-red-700 leading-relaxed italic">
                hCG levels vary widely between individuals. A single reading is less important than the trend over time.
            </p>
          </div>
        </div>

        {/* Result Section */}
        <div className="flex-1">
          <AnimatePresence mode="wait">
            {!results ? (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="h-full min-h-[400px] rounded-[2rem] border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-center p-8 bg-slate-50/30"
              >
                <div className="w-20 h-20 bg-white rounded-3xl shadow-sm flex items-center justify-center text-slate-300 mb-4">
                  <LineChartIcon size={32} />
                </div>
                <h3 className="text-xl font-bold text-slate-400">Progression insights</h3>
                <p className="text-slate-400 max-w-xs mt-2 text-sm">
                  Enter at least two hCG readings taken at different times to see your doubling rate and growth chart.
                </p>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-6"
              >
                {/* Result Hero */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Card className="p-6 rounded-[2rem] bg-gradient-to-br from-red-500 to-rose-600 text-white border-none shadow-xl shadow-red-200">
                        <p className="text-red-100 font-bold text-[10px] uppercase tracking-widest mb-2">Doubling Time</p>
                        <h3 className="text-4xl font-black mb-1">{results.doublingTime.toFixed(1)}</h3>
                        <p className="text-sm font-bold opacity-80">Hours</p>
                    </Card>
                    <Card className="p-6 rounded-[2rem] bg-white border border-red-50 shadow-sm">
                        <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest mb-2">48h Growth</p>
                        <h3 className="text-4xl font-black text-slate-800 mb-1">{results.growth48h.toFixed(1)}%</h3>
                        <div className="flex items-center gap-1 text-emerald-500 font-bold text-xs">
                             <TrendingUp size={12} /> Positive Trend
                        </div>
                    </Card>
                </div>

                {/* Status Alert */}
                <div className={`p-5 rounded-[2rem] border flex gap-4 ${
                    results.trend === 'abnormal' ? 'bg-rose-50 border-rose-200 text-rose-800' :
                    results.trend === 'slow' ? 'bg-amber-50 border-amber-200 text-amber-800' :
                    'bg-emerald-50 border-emerald-200 text-emerald-800'
                }`}>
                    {results.trend === 'abnormal' ? <AlertCircle className="shrink-0" size={24} /> :
                     results.trend === 'slow' ? <AlertTriangle className="shrink-0" size={24} /> :
                     <CheckCircle2 className="shrink-0" size={24} />}
                    <div>
                        <h4 className="font-bold text-sm mb-1">Clinical Assessment</h4>
                        <p className="text-xs leading-relaxed opacity-90 font-medium">{results.assessment}</p>
                    </div>
                </div>

                {/* Trend Chart */}
                <Card className="p-6 md:p-8 rounded-[2rem] bg-white border border-slate-100 shadow-sm h-[300px]">
                    <div className="flex items-center justify-between mb-6">
                        <h4 className="text-xs font-black uppercase text-slate-400 tracking-widest">hCG Trend Chart</h4>
                        <LineChartIcon size={16} className="text-slate-300" />
                    </div>
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={results.chartData}>
                            <defs>
                                <linearGradient id="colorHcg" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.1}/>
                                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                            <XAxis 
                                dataKey="time" 
                                fontSize={10} 
                                tickLine={false} 
                                axisLine={false} 
                                tick={{fill: '#94a3b8', fontWeight: 600}} 
                            />
                            <YAxis 
                                fontSize={10} 
                                tickLine={false} 
                                axisLine={false} 
                                tick={{fill: '#94a3b8', fontWeight: 600}} 
                            />
                            <Tooltip 
                                contentStyle={{
                                    borderRadius: '16px',
                                    border: 'none',
                                    boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                                    fontSize: '12px',
                                    fontWeight: 'bold'
                                }}
                            />
                            <Area 
                                type="monotone" 
                                dataKey="hcg" 
                                stroke="#ef4444" 
                                strokeWidth={3}
                                fillOpacity={1} 
                                fill="url(#colorHcg)" 
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </Card>

                <Button 
                    variant="ghost" 
                    onClick={() => setResults(null)}
                    className="w-full text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                >
                    Clear Analysis
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
