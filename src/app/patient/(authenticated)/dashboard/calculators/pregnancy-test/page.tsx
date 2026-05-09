"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Calendar, 
  Info, 
  RefreshCw, 
  TestTube,
  FlaskConical, 
  AlertCircle,
  CalendarDays,
  Zap,
  CheckCircle2,
  Clock,
  ToggleLeft,
  ToggleRight
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { format, addDays, isBefore, startOfToday, parseISO, differenceInDays } from 'date-fns';
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from 'framer-motion';

const testSchema = z.object({
  inputMode: z.enum(["OVULATION", "LMP"]),
  ovulationDate: z.string().optional(),
  lastPeriodStartDate: z.string().optional(),
  cycleLength: z.number().min(21).max(35).default(28),
}).refine((data) => {
  if (data.inputMode === "OVULATION") return !!data.ovulationDate;
  if (data.inputMode === "LMP") return !!data.lastPeriodStartDate;
  return true;
}, { message: "Date is required", path: ["ovulationDate"] });

type TestFormData = z.infer<typeof testSchema>;

export default function PregnancyTestCalculatorPage() {
  const [results, setResults] = useState<{
    earliestDate: Date;
    bestDate: Date;
    daysUntilEarliest: number;
    daysUntilBest: number;
    isTooRecent: boolean;
  } | null>(null);

  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm<TestFormData>({
    resolver: zodResolver(testSchema) as any,
    defaultValues: {
      inputMode: "OVULATION",
      cycleLength: 28,
    }
  });

  const inputMode = watch("inputMode");

  const onSubmit = (data: TestFormData) => {
    let ovulationDate: Date;
    const today = startOfToday();

    if (data.inputMode === "OVULATION" && data.ovulationDate) {
      ovulationDate = parseISO(data.ovulationDate);
    } else if (data.inputMode === "LMP" && data.lastPeriodStartDate) {
      const lmp = parseISO(data.lastPeriodStartDate);
      ovulationDate = addDays(lmp, (data.cycleLength || 28) - 14);
    } else {
      return;
    }

    const earliestDate = addDays(ovulationDate, 10);
    const bestDate = addDays(ovulationDate, 14);

    setResults({
      earliestDate,
      bestDate,
      daysUntilEarliest: differenceInDays(earliestDate, today),
      daysUntilBest: differenceInDays(bestDate, today),
      isTooRecent: differenceInDays(today, ovulationDate) < 5
    });
  };

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto">
      <Link 
        href="/patient/dashboard/calculators"
        className="flex items-center text-sm text-slate-500 hover:text-teal-600 mb-8 transition-colors group w-fit"
      >
        <ArrowLeft size={18} className="mr-2 group-hover:-translate-x-1 transition-transform" />
        Back to Calculators
      </Link>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Form Section */}
        <div className="flex-1">
          <Card className="p-6 md:p-8 rounded-[2rem] border-teal-100 shadow-xl shadow-teal-500/5 bg-white overflow-hidden relative">
            <div className="absolute top-0 right-0 p-8 opacity-5">
              <TestTube size={120} className="text-teal-600" />
            </div>
            
            <div className="relative">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-12 h-12 rounded-2xl bg-teal-50 flex items-center justify-center text-teal-600">
                  <FlaskConical size={24} />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">Testing Guide</h2>
                  <p className="text-slate-500 text-sm">Find the best time for accurate results</p>
                </div>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                {/* Mode Toggle */}
                <div className="flex p-1 bg-slate-100 rounded-2xl mb-8">
                    <button
                        type="button"
                        onClick={() => setValue("inputMode", "OVULATION")}
                        className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-bold transition-all ${inputMode === "OVULATION" ? "bg-white text-teal-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
                    >
                        <Zap size={14} /> Ovulation
                    </button>
                    <button
                        type="button"
                        onClick={() => setValue("inputMode", "LMP")}
                        className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-bold transition-all ${inputMode === "LMP" ? "bg-white text-teal-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
                    >
                        <Calendar size={14} /> Last Period
                    </button>
                </div>

                <AnimatePresence mode="wait">
                    {inputMode === "OVULATION" ? (
                        <motion.div 
                            key="ov"
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 10 }}
                            className="space-y-2"
                        >
                            <label className="text-sm font-semibold text-slate-700 ml-1">Ovulation Date</label>
                            <Input 
                                type="date" 
                                {...register("ovulationDate")}
                                className="h-12 rounded-xl border-slate-200 focus:border-teal-300 focus:ring-teal-100 transition-all"
                            />
                            {errors.ovulationDate && (
                                <p className="text-rose-500 text-xs mt-1 flex items-center gap-1">
                                <AlertCircle size={12} /> {errors.ovulationDate.message}
                                </p>
                            )}
                        </motion.div>
                    ) : (
                        <motion.div 
                            key="lmp"
                            initial={{ opacity: 0, x: 10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -10 }}
                            className="space-y-6"
                        >
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-700 ml-1">First day of last period</label>
                                <Input 
                                    type="date" 
                                    {...register("lastPeriodStartDate")}
                                    className="h-12 rounded-xl border-slate-200 focus:border-teal-300 focus:ring-teal-100 transition-all"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-700 ml-1">Cycle length (days)</label>
                                <Input 
                                    type="number" 
                                    {...register("cycleLength", { valueAsNumber: true })}
                                    className="h-12 rounded-xl border-slate-200 focus:border-teal-300 focus:ring-teal-100 transition-all"
                                />
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                <Button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="w-full h-14 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 text-white font-bold text-lg shadow-lg shadow-teal-200 transition-all active:scale-[0.98]"
                >
                  {isSubmitting ? <RefreshCw className="animate-spin mr-2" /> : "Check Testing Dates"}
                </Button>
              </form>
            </div>
          </Card>

          <div className="mt-8 p-4 bg-teal-50/50 rounded-2xl border border-teal-100 flex gap-3">
            <Info className="text-teal-500 shrink-0 mt-0.5" size={18} />
            <p className="text-xs text-teal-700 leading-relaxed italic">
                Testing too early may result in a false negative. Most home tests are most accurate after a missed period.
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
                  <Clock size={32} />
                </div>
                <h3 className="text-xl font-bold text-slate-400">Ready to test?</h3>
                <p className="text-slate-400 max-w-xs mt-2 text-sm">
                  We'll help you identify the earliest window for a test and the date for maximum accuracy.
                </p>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-6"
              >
                {/* Earliest Test Card */}
                <Card className="p-6 md:p-8 rounded-[2rem] bg-gradient-to-br from-teal-500 to-cyan-600 text-white border-none shadow-2xl shadow-teal-200 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-6 opacity-10">
                        <Zap size={80} fill="currentColor" />
                    </div>
                    <div className="relative">
                        <div className="flex items-center gap-2 mb-4">
                            <span className="text-[10px] font-black uppercase tracking-widest bg-white/20 px-3 py-1 rounded-full">Earliest Window</span>
                        </div>
                        <h3 className="text-3xl font-black mb-1">{format(results.earliestDate, "MMMM dd, yyyy")}</h3>
                        <p className="text-teal-50 text-sm font-medium">
                            {results.daysUntilEarliest > 0 ? `Wait ${results.daysUntilEarliest} more days` : "You can test now"}
                        </p>
                    </div>
                </Card>

                {/* Accuracy Card */}
                <Card className="p-6 md:p-8 rounded-[2rem] bg-white border border-teal-50 shadow-sm relative overflow-hidden group">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 transition-colors group-hover:bg-emerald-500 group-hover:text-white">
                                <CheckCircle2 size={20} />
                            </div>
                            <div>
                                <h4 className="text-sm font-bold text-slate-900">Highest Accuracy</h4>
                                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">Best time for testing</p>
                            </div>
                        </div>
                    </div>
                    
                    <div className="flex items-end justify-between">
                        <div>
                            <p className="text-2xl font-black text-slate-800">{format(results.bestDate, "MMM dd, yyyy")}</p>
                            <p className="text-xs text-slate-400 mt-1">99% accuracy on this date</p>
                        </div>
                        <div className="text-right">
                             <div className="text-3xl font-black text-emerald-600">
                                {results.daysUntilBest > 0 ? results.daysUntilBest : 0}
                             </div>
                             <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Days Wait</p>
                        </div>
                    </div>
                </Card>

                {results.isTooRecent && (
                    <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 flex gap-3 text-amber-800">
                        <AlertCircle className="shrink-0 mt-0.5" size={18} />
                        <p className="text-xs font-medium leading-relaxed italic">
                            Your ovulation was less than 5 days ago. Pregnancy tests detect hCG, which doesn't start producing until after implantation.
                        </p>
                    </div>
                )}

                {/* Additional Info */}
                <div className="p-6 bg-slate-50/50 rounded-[2rem] border border-slate-100 space-y-4">
                    <div className="flex items-start gap-4">
                        <div className="w-8 h-8 rounded-lg bg-white shadow-sm flex items-center justify-center shrink-0">
                            <Info size={14} className="text-teal-500" />
                        </div>
                        <div>
                            <h5 className="text-xs font-bold text-slate-800 mb-1 tracking-tight">Accuracy Tip</h5>
                            <p className="text-[11px] text-slate-500 leading-normal font-medium">Most tests detect hCG levels of 25 mIU/mL or higher. For the most reliable result, use your first morning urine.</p>
                        </div>
                    </div>
                </div>

                <Button 
                    variant="ghost" 
                    onClick={() => setResults(null)}
                    className="w-full text-slate-400 hover:text-teal-600 hover:bg-teal-50 rounded-xl transition-all"
                >
                    Recalculate
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
