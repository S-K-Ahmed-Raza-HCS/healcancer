"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Calendar, 
  Info, 
  RefreshCw, 
  Clock, 
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Activity,
  Layers,
  ChevronRight,
  TrendingUp,
  Baby
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { format, addDays, isBefore, startOfToday, parseISO, differenceInDays, differenceInWeeks } from 'date-fns';
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from 'framer-motion';

const weeksSchema = z.object({
  inputMode: z.enum(["WEEKS", "LMP", "DUE_DATE"]),
  weeks: z.number().min(1).max(42).optional(),
  lastPeriodStartDate: z.string().optional(),
  dueDate: z.string().optional(),
}).refine((data) => {
  if (data.inputMode === "WEEKS") return data.weeks !== undefined;
  if (data.inputMode === "LMP") return !!data.lastPeriodStartDate;
  if (data.inputMode === "DUE_DATE") return !!data.dueDate;
  return true;
}, { message: "Value is required", path: ["weeks"] });

type WeeksFormData = z.infer<typeof weeksSchema>;

const monthMapping = [
  { range: [1, 4], month: "Month 1", trimester: "1st Trimester" },
  { range: [5, 8], month: "Month 2", trimester: "1st Trimester" },
  { range: [9, 13], month: "Month 3", trimester: "1st Trimester" },
  { range: [14, 17], month: "Month 4", trimester: "2nd Trimester" },
  { range: [18, 22], month: "Month 5", trimester: "2nd Trimester" },
  { range: [23, 27], month: "Month 6", trimester: "2nd Trimester" },
  { range: [28, 31], month: "Month 7", trimester: "3rd Trimester" },
  { range: [32, 35], month: "Month 8", trimester: "3rd Trimester" },
  { range: [36, 42], month: "Month 9", trimester: "3rd Trimester" },
];

export default function WeeksToMonthsPage() {
  const [results, setResults] = useState<{
    weeks: number;
    month: string;
    trimester: string;
    progress: number;
  } | null>(null);

  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm<WeeksFormData>({
    resolver: zodResolver(weeksSchema) as any,
    defaultValues: {
      inputMode: "WEEKS",
      weeks: 10,
    }
  });

  const inputMode = watch("inputMode");
  const weeksValue = watch("weeks");

  const getMonthData = (weeks: number) => {
    const roundedWeeks = Math.max(1, Math.min(42, Math.floor(weeks)));
    const data = monthMapping.find(m => roundedWeeks >= m.range[0] && roundedWeeks <= m.range[1]);
    return data || monthMapping[monthMapping.length - 1];
  };

  const onSubmit = (data: WeeksFormData) => {
    let finalWeeks: number = 0;
    const today = startOfToday();

    if (data.inputMode === "WEEKS") {
      finalWeeks = data.weeks || 0;
    } else if (data.inputMode === "LMP" && data.lastPeriodStartDate) {
      const lmp = parseISO(data.lastPeriodStartDate);
      finalWeeks = differenceInDays(today, lmp) / 7;
    } else if (data.inputMode === "DUE_DATE" && data.dueDate) {
      const edd = parseISO(data.dueDate);
      finalWeeks = 40 - (differenceInDays(edd, today) / 7);
    }

    const { month, trimester } = getMonthData(finalWeeks);
    
    setResults({
      weeks: Math.max(1, Math.floor(finalWeeks)),
      month,
      trimester,
      progress: Math.min(Math.max((finalWeeks / 40) * 100, 0), 100)
    });
  };

  // Sync results if weeks changes in WEEKS mode
  useEffect(() => {
      if (inputMode === "WEEKS" && weeksValue) {
          const { month, trimester } = getMonthData(weeksValue);
          setResults({
              weeks: weeksValue,
              month,
              trimester,
              progress: (weeksValue / 40) * 100
          });
      }
  }, [weeksValue, inputMode]);

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto">
      <Link 
        href="/patient/dashboard/calculators"
        className="flex items-center text-sm text-slate-500 hover:text-yellow-600 mb-8 transition-colors group w-fit"
      >
        <ArrowLeft size={18} className="mr-2 group-hover:-translate-x-1 transition-transform" />
        Back to Calculators
      </Link>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Form Section */}
        <div className="flex-1">
          <Card className="p-6 md:p-8 rounded-[2rem] border-yellow-100 shadow-xl shadow-yellow-500/5 bg-white overflow-hidden relative">
            <div className="absolute top-0 right-0 p-8 opacity-5">
              <TrendingUp size={120} className="text-yellow-600" />
            </div>
            
            <div className="relative">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-12 h-12 rounded-2xl bg-yellow-50 flex items-center justify-center text-yellow-600">
                  <Clock size={24} />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">Weeks to Months</h2>
                  <p className="text-slate-500 text-sm">Obstetric conversion tool</p>
                </div>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                {/* Mode Toggle */}
                <div className="flex p-1 bg-slate-100 rounded-2xl">
                    <button
                        type="button"
                        onClick={() => setValue("inputMode", "WEEKS")}
                        className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-[10px] font-black transition-all uppercase tracking-tighter ${inputMode === "WEEKS" ? "bg-white text-yellow-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
                    >
                        Weeks
                    </button>
                    <button
                        type="button"
                        onClick={() => setValue("inputMode", "LMP")}
                        className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-[10px] font-black transition-all uppercase tracking-tighter ${inputMode === "LMP" ? "bg-white text-yellow-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
                    >
                        LMP
                    </button>
                    <button
                        type="button"
                        onClick={() => setValue("inputMode", "DUE_DATE")}
                        className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-[10px] font-black transition-all uppercase tracking-tighter ${inputMode === "DUE_DATE" ? "bg-white text-yellow-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
                    >
                        Due Date
                    </button>
                </div>

                <AnimatePresence mode="wait">
                    {inputMode === "WEEKS" && (
                        <motion.div 
                            key="weeks"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="space-y-6"
                        >
                            <div className="space-y-4">
                                <div className="flex justify-between items-end">
                                    <label className="text-sm font-bold text-slate-700 ml-1">Current Week</label>
                                    <span className="text-2xl font-black text-yellow-600">{weeksValue} Weeks</span>
                                </div>
                                <input 
                                    type="range" 
                                    min="1" 
                                    max="42" 
                                    {...register("weeks", { valueAsNumber: true })}
                                    className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-yellow-500"
                                />
                            </div>
                        </motion.div>
                    )}

                    {inputMode === "LMP" && (
                        <motion.div 
                            key="lmp"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="space-y-2"
                        >
                            <label className="text-sm font-bold text-slate-700 ml-1">Last Period Date (LMP)</label>
                            <Input 
                                type="date" 
                                {...register("lastPeriodStartDate")}
                                className="h-12 rounded-xl border-slate-200 focus:border-yellow-300 focus:ring-yellow-100 transition-all"
                            />
                        </motion.div>
                    )}

                    {inputMode === "DUE_DATE" && (
                        <motion.div 
                            key="due"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="space-y-2"
                        >
                            <label className="text-sm font-bold text-slate-700 ml-1">Estimated Due Date</label>
                            <Input 
                                type="date" 
                                {...register("dueDate")}
                                className="h-12 rounded-xl border-slate-200 focus:border-yellow-300 focus:ring-yellow-100 transition-all"
                            />
                        </motion.div>
                    )}
                </AnimatePresence>

                {inputMode !== "WEEKS" && (
                    <Button 
                        type="submit" 
                        disabled={isSubmitting}
                        className="w-full h-14 rounded-2xl bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white font-bold text-lg shadow-lg shadow-yellow-200 transition-all active:scale-[0.98]"
                    >
                        {isSubmitting ? <RefreshCw className="animate-spin mr-2" /> : "Convert to Months"}
                    </Button>
                )}
              </form>
            </div>
          </Card>

          <div className="mt-8 p-4 bg-yellow-50/50 rounded-2xl border border-yellow-100 flex gap-3">
            <Info className="text-yellow-600 shrink-0 mt-0.5" size={18} />
            <p className="text-xs text-yellow-700 leading-relaxed italic">
                Obstetric months are calculated based on 4-week blocks rather than calendar months to match clinical pregnancy tracking.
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
                  <Layers size={32} />
                </div>
                <h3 className="text-xl font-bold text-slate-400">Month-by-month view</h3>
                <p className="text-slate-400 max-w-xs mt-2 text-sm">
                  Select your current week or entry method to see exactly which month and trimester you're in.
                </p>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-6"
              >
                {/* Month Hero Card */}
                <Card className="p-8 rounded-[2rem] bg-gradient-to-br from-yellow-500 to-orange-600 text-white border-none shadow-2xl shadow-yellow-200 relative overflow-hidden text-center">
                    <div className="absolute -bottom-8 -left-8 opacity-10">
                        <Baby size={180} fill="currentColor" />
                    </div>
                    <div className="relative">
                        <p className="text-yellow-50 font-black text-xs mb-4 uppercase tracking-[0.2em]">You are in</p>
                        <h3 className="text-7xl font-black mb-2 tracking-tighter">{results.month}</h3>
                        
                        <div className="mt-8 flex items-center justify-center gap-3">
                             <div className="bg-white/20 backdrop-blur-md px-6 py-2 rounded-2xl text-xs font-black uppercase border border-white/20">
                                {results.trimester}
                             </div>
                             <div className="bg-white/20 backdrop-blur-md px-6 py-2 rounded-2xl text-xs font-black uppercase border border-white/20">
                                Week {results.weeks}
                             </div>
                        </div>
                    </div>
                </Card>

                {/* Progress Summary */}
                <Card className="p-6 md:p-8 rounded-[2rem] bg-white border border-slate-100 shadow-sm">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center text-orange-600">
                            <Activity size={20} />
                        </div>
                        <div>
                            <h4 className="text-sm font-bold text-slate-900 uppercase tracking-widest">Journey Progress</h4>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">Based on standard 40 weeks</p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className="h-4 w-full bg-slate-50 rounded-full overflow-hidden p-1">
                            <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: `${results.progress}%` }}
                                className="h-full bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full shadow-sm"
                            />
                        </div>
                        <div className="flex justify-between items-center text-[10px] font-black text-slate-400 uppercase">
                            <span className={results.weeks <= 13 ? "text-yellow-600" : ""}>1st Tri</span>
                            <span className={results.weeks > 13 && results.weeks <= 27 ? "text-orange-600" : ""}>2nd Tri</span>
                            <span className={results.weeks > 27 ? "text-red-600" : ""}>3rd Tri</span>
                        </div>
                    </div>
                </Card>

                {/* Detailed Mapping Info */}
                <div className="grid grid-cols-1 gap-3">
                  <div className="p-5 bg-slate-50/50 rounded-2xl border border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-white shadow-sm flex items-center justify-center text-yellow-500">
                            <CalendarDays size={16} />
                        </div>
                        <span className="text-xs font-bold text-slate-600">Gestational Weeks</span>
                    </div>
                    <span className="text-sm font-black text-slate-800">{results.weeks} Weeks</span>
                  </div>
                  
                  <div className="p-5 bg-white rounded-2xl border border-slate-100 flex items-center gap-3 shadow-sm">
                     <AlertCircle size={16} className="text-slate-300" />
                     <p className="text-[10px] text-slate-500 font-medium italic">
                        Month 9 includes everything from week 36 until birth.
                     </p>
                  </div>
                </div>

                {inputMode !== "WEEKS" && (
                    <Button 
                        variant="ghost" 
                        onClick={() => setResults(null)}
                        className="w-full text-slate-400 hover:text-yellow-600 hover:bg-yellow-50 rounded-xl transition-all"
                    >
                        Reset Conversion
                    </Button>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
