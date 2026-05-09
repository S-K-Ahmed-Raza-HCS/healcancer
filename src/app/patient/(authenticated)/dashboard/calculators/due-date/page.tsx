"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Calendar, 
  Info, 
  RefreshCw, 
  Baby,
  Clock, 
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Activity,
  Layers,
  ChevronRight
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { format, addDays, isBefore, startOfToday, parseISO, differenceInDays, differenceInWeeks } from 'date-fns';
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from 'framer-motion';

const dueDateSchema = z.object({
  lastPeriodStartDate: z.string().min(1, "Please select a date"),
  cycleLength: z.number({ message: "Must be a number" }).min(21, "Min length is 21 days").max(35, "Max length is 35 days"),
});

type DueDateFormData = z.infer<typeof dueDateSchema>;

export default function DueDateCalculatorPage() {
  const [results, setResults] = useState<{
    edd: Date;
    weeks: number;
    days: number;
    trimester: string;
    progress: number;
    isOverdue: boolean;
    isOld: boolean;
  } | null>(null);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<DueDateFormData>({
    resolver: zodResolver(dueDateSchema) as any,
    defaultValues: {
      cycleLength: 28,
    }
  });

  const onSubmit = (data: DueDateFormData) => {
    const lmp = parseISO(data.lastPeriodStartDate);
    const cycleLength = data.cycleLength;
    const today = startOfToday();

    // Naegele’s rule adjusted for cycle length: LMP + 280 days + (cycleLength - 28)
    const adjustment = cycleLength - 28;
    const edd = addDays(lmp, 280 + adjustment);

    const totalDays = differenceInDays(today, lmp);
    const weeks = Math.floor(totalDays / 7);
    const days = totalDays % 7;

    let trimester = "1st Trimester";
    if (weeks >= 28) trimester = "3rd Trimester";
    else if (weeks >= 14) trimester = "2nd Trimester";

    // Progress percentage (based on 40 weeks)
    const progress = Math.min(Math.max((totalDays / 280) * 100, 0), 100);

    setResults({
      edd,
      weeks,
      days,
      trimester,
      progress,
      isOverdue: weeks >= 42,
      isOld: weeks < 0
    });
  };

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto">
      <Link 
        href="/patient/dashboard/calculators"
        className="flex items-center text-sm text-slate-500 hover:text-emerald-600 mb-8 transition-colors group w-fit"
      >
        <ArrowLeft size={18} className="mr-2 group-hover:-translate-x-1 transition-transform" />
        Back to Calculators
      </Link>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Form Section */}
        <div className="flex-1">
          <Card className="p-6 md:p-8 rounded-[2rem] border-emerald-100 shadow-xl shadow-emerald-500/5 bg-white overflow-hidden relative">
            <div className="absolute top-0 right-0 p-8 opacity-5">
              <Baby size={120} className="text-emerald-600" />
            </div>
            
            <div className="relative">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600">
                  <CalendarDays size={24} />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">Due Date</h2>
                  <p className="text-slate-500 text-sm">Standard clinical calculation</p>
                </div>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 ml-1">
                    First day of last period (LMP)
                  </label>
                  <Input 
                    type="date" 
                    {...register("lastPeriodStartDate")}
                    className="h-12 rounded-xl border-slate-200 focus:border-emerald-300 focus:ring-emerald-100 transition-all"
                  />
                  {errors.lastPeriodStartDate && (
                    <p className="text-rose-500 text-xs mt-1 flex items-center gap-1">
                      <AlertCircle size={12} /> {errors.lastPeriodStartDate.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 ml-1">
                    Average cycle length (days)
                  </label>
                  <Input 
                    type="number" 
                    {...register("cycleLength", { valueAsNumber: true })}
                    placeholder="e.g. 28"
                    className="h-12 rounded-xl border-slate-200 focus:border-emerald-300 focus:ring-emerald-100 transition-all"
                  />
                  {errors.cycleLength && (
                    <p className="text-rose-500 text-xs mt-1 flex items-center gap-1">
                      <AlertCircle size={12} /> {errors.cycleLength.message}
                    </p>
                  )}
                </div>

                <Button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="w-full h-14 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-bold text-lg shadow-lg shadow-emerald-200 transition-all active:scale-[0.98]"
                >
                  {isSubmitting ? <RefreshCw className="animate-spin mr-2" /> : "Calculate My Due Date"}
                </Button>
              </form>
            </div>
          </Card>

          <div className="mt-8 p-4 bg-emerald-50/50 rounded-2xl border border-emerald-100 flex gap-3">
            <Info className="text-emerald-600 shrink-0 mt-0.5" size={18} />
            <p className="text-xs text-emerald-700 leading-relaxed italic">
                Only about 4% of babies are born on their exact due date. This calculation is an estimate for medical planning.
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
                  <Baby size={32} />
                </div>
                <h3 className="text-xl font-bold text-slate-400">Calculate your timeline</h3>
                <p className="text-slate-400 max-w-xs mt-2 text-sm">
                  Enter your last period date to see your estimated due date and track your current pregnancy progress.
                </p>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-6"
              >
                {/* EDD Hero Card */}
                <Card className="p-8 rounded-[2rem] bg-gradient-to-br from-emerald-500 to-teal-600 text-white border-none shadow-2xl shadow-emerald-200 relative overflow-hidden">
                    <div className="absolute -bottom-8 -right-8 opacity-10">
                        <CheckCircle2 size={180} fill="currentColor" />
                    </div>
                    <div className="relative">
                        <div className="flex items-center gap-2 mb-6">
                            <span className="text-[10px] font-black uppercase tracking-widest bg-white/20 px-3 py-1 rounded-full">Estimated Due Date</span>
                        </div>
                        <h3 className="text-5xl font-black mb-1">{format(results.edd, "MMMM dd")}</h3>
                        <p className="text-emerald-50 text-lg font-medium">{format(results.edd, "yyyy")}</p>
                        
                        <div className="mt-8 flex items-center gap-4">
                            <div className="bg-white/20 backdrop-blur-md px-4 py-2 rounded-xl border border-white/20">
                                <p className="text-[10px] font-bold uppercase opacity-80 mb-0.5">Trimester</p>
                                <p className="text-sm font-black">{results.trimester}</p>
                            </div>
                        </div>
                    </div>
                </Card>

                {results.isOverdue && (
                    <div className="p-4 bg-rose-50 rounded-2xl border border-rose-200 flex gap-3 text-rose-800">
                        <AlertCircle className="shrink-0 mt-0.5" size={18} />
                        <p className="text-xs font-medium leading-relaxed italic">
                            Gestational age is over 42 weeks. Please consult your obstetrician for clinical assessment.
                        </p>
                    </div>
                )}

                {/* Progress Summary */}
                <Card className="p-6 md:p-8 rounded-[2rem] bg-white border border-emerald-50 shadow-sm relative overflow-hidden group">
                    <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
                                <Activity size={20} />
                            </div>
                            <div>
                                <h4 className="text-sm font-bold text-slate-900">Pregnancy Progress</h4>
                                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">Week by week tracking</p>
                            </div>
                        </div>
                        <div className="text-right">
                             <span className="text-2xl font-black text-emerald-600">{results.weeks}w {results.days}d</span>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className="h-4 w-full bg-slate-100 rounded-full overflow-hidden p-1">
                            <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: `${results.progress}%` }}
                                className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 rounded-full shadow-sm"
                            />
                        </div>
                        <div className="flex justify-between text-[10px] font-black text-slate-400 uppercase tracking-widest">
                            <span>Conception</span>
                            <span>{Math.round(results.progress)}% Complete</span>
                            <span>Birth</span>
                        </div>
                    </div>
                </Card>

                {/* Milestone Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-5 bg-slate-50/50 rounded-2xl border border-slate-100 flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center text-emerald-500 shrink-0">
                            <Layers size={18} />
                        </div>
                        <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter mb-0.5">Current Stage</p>
                            <p className="text-sm font-bold text-slate-800">{results.trimester}</p>
                        </div>
                    </div>
                    <div className="p-5 bg-slate-50/50 rounded-2xl border border-slate-100 flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center text-teal-500 shrink-0">
                            <Clock size={18} />
                        </div>
                        <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter mb-0.5">Days to Due Date</p>
                            <p className="text-sm font-bold text-slate-800">{280 - (results.weeks * 7 + results.days)} Days</p>
                        </div>
                    </div>
                </div>

                <Button 
                    variant="ghost" 
                    onClick={() => setResults(null)}
                    className="w-full text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all"
                >
                    Clear and Restart
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
