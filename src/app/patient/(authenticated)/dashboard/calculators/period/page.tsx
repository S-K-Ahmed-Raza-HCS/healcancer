"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Calendar, 
  Info, 
  RefreshCw, 
  Droplet,
  Clock, 
  AlertCircle,
  CalendarDays,
  Heart
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { format, addDays, differenceInDays, isBefore, startOfToday, parseISO } from 'date-fns';
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from 'framer-motion';

const periodSchema = z.object({
  lastPeriodStartDate: z.string().min(1, "Please select a date"),
  cycleLength: z.number().min(21, "Min length is 21 days").max(35, "Max length is 35 days"),
  periodDuration: z.number().min(2, "Min duration is 2 days").max(10, "Max duration is 10 days"),
});

type PeriodFormData = z.infer<typeof periodSchema>;

export default function PeriodCalculatorPage() {
  const [results, setResults] = useState<{
    startDate: Date;
    endDate: Date;
    daysUntil: number;
    warning?: string;
  } | null>(null);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<PeriodFormData>({
    resolver: zodResolver(periodSchema) as any,
    defaultValues: {
      cycleLength: 28,
      periodDuration: 5,
    }
  });

  const onSubmit = (data: PeriodFormData) => {
    const lmp = parseISO(data.lastPeriodStartDate);
    const cycleLength = data.cycleLength;
    const duration = data.periodDuration;
    const today = startOfToday();

    let nextStart = addDays(lmp, cycleLength);
    
    // Shift if today is past nextStart
    while (isBefore(nextStart, today)) {
        nextStart = addDays(nextStart, cycleLength);
    }

    const nextEnd = addDays(nextStart, duration - 1);
    const daysUntil = differenceInDays(nextStart, today);

    let warning = "";
    if (duration > 7) {
        warning = "A period duration longer than 7 days can sometimes indicate underlying conditions. Please consult a healthcare professional if this is a recurring pattern.";
    }

    setResults({
      startDate: nextStart,
      endDate: nextEnd,
      daysUntil: daysUntil,
      warning
    });
  };

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto">
      <Link 
        href="/patient/dashboard/calculators"
        className="flex items-center text-sm text-slate-500 hover:text-rose-600 mb-8 transition-colors group w-fit"
      >
        <ArrowLeft size={18} className="mr-2 group-hover:-translate-x-1 transition-transform" />
        Back to Calculators
      </Link>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Form Section */}
        <div className="flex-1">
          <Card className="p-6 md:p-8 rounded-[2rem] border-rose-100 shadow-xl shadow-rose-500/5 bg-white overflow-hidden relative">
            <div className="absolute top-0 right-0 p-8 opacity-5">
              <Droplet size={120} className="text-rose-600" />
            </div>
            
            <div className="relative">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-rose-50 flex items-center justify-center text-rose-600">
                  <Droplet size={24} />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">Period Predictor</h2>
                  <p className="text-slate-500 text-sm">Calculate your next start and end dates</p>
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
                    className="h-12 rounded-xl border-slate-200 focus:border-rose-300 focus:ring-rose-100 transition-all"
                  />
                  {errors.lastPeriodStartDate && (
                    <p className="text-rose-500 text-xs mt-1 flex items-center gap-1">
                      <AlertCircle size={12} /> {errors.lastPeriodStartDate.message}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700 ml-1">
                      Cycle length (days)
                    </label>
                    <Input 
                      type="number" 
                      {...register("cycleLength", { valueAsNumber: true })}
                      placeholder="e.g. 28"
                      className="h-12 rounded-xl border-slate-200 focus:border-rose-300 focus:ring-rose-100 transition-all"
                    />
                    {errors.cycleLength && (
                      <p className="text-rose-500 text-xs mt-1 flex items-center gap-1">
                        <AlertCircle size={12} /> {errors.cycleLength.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700 ml-1">
                      Period duration (days)
                    </label>
                    <Input 
                      type="number" 
                      {...register("periodDuration", { valueAsNumber: true })}
                      placeholder="e.g. 5"
                      className="h-12 rounded-xl border-slate-200 focus:border-rose-300 focus:ring-rose-100 transition-all"
                    />
                    {errors.periodDuration && (
                      <p className="text-rose-500 text-xs mt-1 flex items-center gap-1">
                        <AlertCircle size={12} /> {errors.periodDuration.message}
                      </p>
                    )}
                  </div>
                </div>

                <Button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="w-full h-14 rounded-2xl bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white font-bold text-lg shadow-lg shadow-rose-200 transition-all active:scale-[0.98]"
                >
                  {isSubmitting ? <RefreshCw className="animate-spin mr-2" /> : "Predict Next Period"}
                </Button>
              </form>
            </div>
          </Card>

          <div className="mt-8 p-4 bg-rose-50/50 rounded-2xl border border-rose-100 flex gap-3">
            <Info className="text-rose-500 shrink-0 mt-0.5" size={18} />
            <p className="text-xs text-rose-700 leading-relaxed italic">
              This is an estimate based on average values. Individual cycles may vary due to stress, diet, or other health factors.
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
                  <CalendarDays size={32} />
                </div>
                <h3 className="text-xl font-bold text-slate-400">Ready to calculate</h3>
                <p className="text-slate-400 max-w-xs mt-2 text-sm">
                  Enter your cycle details to get a clear timeline of your next period.
                </p>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-6"
              >
                {/* Highlighted Next Period */}
                <Card className="p-8 rounded-[2rem] bg-gradient-to-br from-rose-500 to-pink-600 text-white border-none shadow-2xl shadow-rose-200 relative overflow-hidden">
                  <div className="absolute -bottom-8 -left-8 opacity-10">
                    <Droplet size={180} fill="currentColor" />
                  </div>
                  
                  <div className="relative text-center">
                    <p className="text-rose-100 font-medium text-sm mb-2 uppercase tracking-widest">Next Period Expected In</p>
                    <h3 className="text-6xl font-black mb-2">{results.daysUntil}</h3>
                    <p className="text-2xl font-bold text-rose-50 mb-8">{results.daysUntil === 1 ? 'Day' : 'Days'}</p>

                    <div className="grid grid-cols-1 gap-4">
                      <div className="bg-white/10 backdrop-blur-md p-6 rounded-3xl border border-white/20">
                        <div className="flex items-center justify-center gap-3 mb-1 text-rose-100">
                          <Calendar size={18} />
                          <span className="text-xs font-bold uppercase tracking-wider">Start - End Dates</span>
                        </div>
                        <p className="text-xl font-black">
                          {format(results.startDate, "MMM dd")} — {format(results.endDate, "MMM dd")}
                        </p>
                        <p className="text-xs text-rose-100 mt-1 opacity-80">{format(results.startDate, "yyyy")}</p>
                      </div>
                    </div>
                  </div>
                </Card>

                {results.warning && (
                    <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 flex gap-3 text-amber-800">
                        <AlertCircle className="shrink-0 mt-0.5" size={18} />
                        <p className="text-xs font-medium leading-relaxed">{results.warning}</p>
                    </div>
                )}

                <div className="p-6 bg-white rounded-[2rem] border border-slate-100 shadow-sm space-y-4">
                  <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                    <Clock size={16} className="text-rose-400" />
                    Timeline Overview
                  </h4>
                  <div className="space-y-4 relative before:absolute before:left-[19px] before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-100">
                    <div className="flex items-start gap-4 relative">
                        <div className="w-10 h-10 rounded-full bg-rose-50 border-4 border-white shadow-sm flex items-center justify-center z-10">
                            <Heart size={14} className="text-rose-500" fill="currentColor" />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-tighter">Starts On</p>
                            <p className="text-sm font-black text-slate-800">{format(results.startDate, "EEEE, MMMM dd")}</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-4 relative">
                        <div className="w-10 h-10 rounded-full bg-slate-50 border-4 border-white shadow-sm flex items-center justify-center z-10">
                            <Clock size={14} className="text-slate-400" />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-tighter">Ends On</p>
                            <p className="text-sm font-black text-slate-800">{format(results.endDate, "EEEE, MMMM dd")}</p>
                        </div>
                    </div>
                  </div>
                </div>

                <Button 
                    variant="ghost" 
                    onClick={() => setResults(null)}
                    className="w-full text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                >
                    Reset and Recalculate
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
