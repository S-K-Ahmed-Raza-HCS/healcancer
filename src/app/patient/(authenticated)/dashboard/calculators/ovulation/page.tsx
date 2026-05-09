"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Calendar, 
  Info, 
  RefreshCw, 
  Activity,
  Zap, 
  AlertCircle,
  CalendarDays,
  Sparkles,
  Heart
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { format, addDays, subDays, isBefore, startOfToday, parseISO } from 'date-fns';
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from 'framer-motion';

const ovulationSchema = z.object({
  lastPeriodStartDate: z.string().min(1, "Please select a date"),
  cycleLength: z.number().min(21, "Min length is 21 days").max(35, "Max length is 35 days"),
});

type OvulationFormData = z.infer<typeof ovulationSchema>;

export default function OvulationCalculatorPage() {
  const [results, setResults] = useState<{
    ovulationDate: Date;
    fertileStart: Date;
    fertileEnd: Date;
    nextPeriod: Date;
    isIrregular: boolean;
  } | null>(null);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<OvulationFormData>({
    resolver: zodResolver(ovulationSchema) as any,
    defaultValues: {
      cycleLength: 28,
    }
  });

  const onSubmit = (data: OvulationFormData) => {
    const lmp = parseISO(data.lastPeriodStartDate);
    const cycleLength = data.cycleLength;
    const today = startOfToday();

    // Base calculation: Ovulation typically occurs 14 days BEFORE the next period
    let baseLMP = lmp;
    let nextPeriod = addDays(baseLMP, cycleLength);
    
    // Shift if next period is in the past
    while (isBefore(nextPeriod, today)) {
        baseLMP = addDays(baseLMP, cycleLength);
        nextPeriod = addDays(baseLMP, cycleLength);
    }

    const ovulationDate = subDays(nextPeriod, 14);
    const fertileStart = subDays(ovulationDate, 5);
    const fertileEnd = addDays(ovulationDate, 1);

    setResults({
      ovulationDate,
      fertileStart,
      fertileEnd,
      nextPeriod,
      isIrregular: cycleLength < 24 || cycleLength > 32
    });
  };

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto">
      <Link 
        href="/patient/dashboard/calculators"
        className="flex items-center text-sm text-slate-500 hover:text-purple-600 mb-8 transition-colors group w-fit"
      >
        <ArrowLeft size={18} className="mr-2 group-hover:-translate-x-1 transition-transform" />
        Back to Calculators
      </Link>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Form Section */}
        <div className="flex-1">
          <Card className="p-6 md:p-8 rounded-[2rem] border-purple-100 shadow-xl shadow-purple-500/5 bg-white overflow-hidden relative">
            <div className="absolute top-0 right-0 p-8 opacity-5">
              <Sparkles size={120} className="text-purple-600" />
            </div>
            
            <div className="relative">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-purple-50 flex items-center justify-center text-purple-600">
                  <Activity size={24} />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">Ovulation Tracker</h2>
                  <p className="text-slate-500 text-sm">Estimate your fertile window</p>
                </div>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 ml-1">
                    First day of your last period
                  </label>
                  <Input 
                    type="date" 
                    {...register("lastPeriodStartDate")}
                    className="h-12 rounded-xl border-slate-200 focus:border-purple-300 focus:ring-purple-100 transition-all"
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
                    className="h-12 rounded-xl border-slate-200 focus:border-purple-300 focus:ring-purple-100 transition-all"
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
                  className="w-full h-14 rounded-2xl bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-bold text-lg shadow-lg shadow-purple-200 transition-all active:scale-[0.98]"
                >
                  {isSubmitting ? <RefreshCw className="animate-spin mr-2" /> : "Calculate Fertility Window"}
                </Button>
              </form>
            </div>
          </Card>

          <div className="mt-8 p-4 bg-purple-50/50 rounded-2xl border border-purple-100 flex gap-3">
            <Info className="text-purple-500 shrink-0 mt-0.5" size={18} />
            <p className="text-xs text-purple-700 leading-relaxed italic">
              Ovulation calculators are most accurate for regular cycles. This tool should not be used as a method of birth control.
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
                  <Zap size={32} />
                </div>
                <h3 className="text-xl font-bold text-slate-400">Discover your fertile days</h3>
                <p className="text-slate-400 max-w-xs mt-2 text-sm">
                  Complete the details on the left to see your predicted ovulation date and peak fertility window.
                </p>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-6"
              >
                {/* Ovulation Date Card */}
                <Card className="p-8 rounded-[2rem] bg-gradient-to-br from-purple-500 to-blue-600 text-white border-none shadow-2xl shadow-purple-200 relative overflow-hidden">
                  <div className="absolute -bottom-8 -right-8 opacity-10">
                    <Sparkles size={180} fill="currentColor" />
                  </div>
                  
                  <div className="relative">
                    <div className="flex items-center gap-2 mb-6">
                      <div className="bg-white/20 p-2 rounded-lg backdrop-blur-md">
                        <Zap size={16} className="text-yellow-300" />
                      </div>
                      <span className="text-xs font-bold uppercase tracking-widest text-purple-100">Estimated Ovulation Day</span>
                    </div>
                    
                    <h3 className="text-5xl font-black mb-2">{format(results.ovulationDate, "dd MMMM")}</h3>
                    <p className="text-lg font-medium text-purple-100">{format(results.ovulationDate, "yyyy")}</p>
                  </div>
                </Card>

                {/* Fertile Window Card */}
                <Card className="p-6 rounded-[2rem] bg-white border border-purple-50 shadow-sm overflow-hidden">
                   <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-50">
                      <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center text-green-600">
                        <Heart size={20} fill="currentColor" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-slate-900">Your Fertile Window</h4>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">Best time to conceive</p>
                      </div>
                   </div>

                   <div className="flex items-center justify-between">
                      <div className="text-center flex-1">
                        <p className="text-[10px] font-bold text-slate-400 mb-1">STARTS</p>
                        <p className="text-sm font-black text-slate-800">{format(results.fertileStart, "MMM dd")}</p>
                      </div>
                      <div className="w-px h-8 bg-slate-100" />
                      <div className="text-center flex-1 px-4">
                        <div className="h-1.5 w-full bg-gradient-to-r from-green-400 to-blue-400 rounded-full" />
                        <p className="text-[10px] font-bold text-green-600 mt-2">6 DAYS PEAK</p>
                      </div>
                      <div className="w-px h-8 bg-slate-100" />
                      <div className="text-center flex-1">
                        <p className="text-[10px] font-bold text-slate-400 mb-1">ENDS</p>
                        <p className="text-sm font-black text-slate-800">{format(results.fertileEnd, "MMM dd")}</p>
                      </div>
                   </div>
                </Card>

                {results.isIrregular && (
                    <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 flex gap-3 text-amber-800">
                        <AlertCircle className="shrink-0 mt-0.5" size={18} />
                        <p className="text-xs font-medium leading-relaxed italic">
                            Your cycle length is outside the typical 24-32 day range. Calculations may be less accurate for irregular cycles.
                        </p>
                    </div>
                )}

                {/* Additional Info */}
                <div className="grid grid-cols-1 gap-3">
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <CalendarDays size={18} className="text-slate-400" />
                        <span className="text-xs font-bold text-slate-600">Next Expected Period</span>
                    </div>
                    <span className="text-sm font-black text-slate-800">{format(results.nextPeriod, "MMM dd, yyyy")}</span>
                  </div>
                </div>

                <Button 
                    variant="ghost" 
                    onClick={() => setResults(null)}
                    className="w-full text-slate-400 hover:text-purple-600 hover:bg-purple-50 rounded-xl transition-all"
                >
                    Clear results
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
