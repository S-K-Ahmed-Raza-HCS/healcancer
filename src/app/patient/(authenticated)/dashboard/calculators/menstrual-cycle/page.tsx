"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Calendar, 
  Info, 
  RefreshCw, 
  CalendarCheck, 
  Clock, 
  AlertCircle,
  ChevronRight,
  Heart
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { format, addDays, differenceInDays, isBefore, startOfToday, parseISO, subMonths } from 'date-fns';
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from 'framer-motion';

const cycleSchema = z.object({
  lastPeriodStartDate: z.string().min(1, "Please select a date"),
  cycleLength: z.number().min(21, "Min length is 21 days").max(35, "Max length is 35 days"),
  predictionCount: z.number().min(3).max(6),
});

type CycleFormData = z.infer<typeof cycleSchema>;

export default function MenstrualCyclePage() {
  const [predictions, setPredictions] = useState<{
    nextPeriod: Date;
    daysUntil: number;
    futureDates: Date[];
    warning?: string;
  } | null>(null);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<CycleFormData>({
    resolver: zodResolver(cycleSchema) as any,
    defaultValues: {
      cycleLength: 28,
      predictionCount: 3,
    }
  });

  const onSubmit = (data: CycleFormData) => {
    const lmp = parseISO(data.lastPeriodStartDate);
    const cycleLength = data.cycleLength;
    const count = data.predictionCount;
    const today = startOfToday();

    // Edge case: LMP too old
    let warning = "";
    if (isBefore(lmp, subMonths(today, 6))) {
        warning = "Your last period was more than 6 months ago. For better accuracy, please consult a doctor if your cycles are highly irregular.";
    }

    let nextDate = addDays(lmp, cycleLength);
    
    // Shift base date if today is past nextDate
    while (isBefore(nextDate, today)) {
        nextDate = addDays(nextDate, cycleLength);
    }

    const futureDates: Date[] = [];
    for (let i = 1; i < count; i++) {
      futureDates.push(addDays(nextDate, cycleLength * i));
    }

    setPredictions({
      nextPeriod: nextDate,
      daysUntil: differenceInDays(nextDate, today),
      futureDates: futureDates,
      warning
    });
  };

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto">
      <Link 
        href="/patient/dashboard/calculators"
        className="flex items-center text-sm text-slate-500 hover:text-pink-600 mb-8 transition-colors group w-fit"
      >
        <ArrowLeft size={18} className="mr-2 group-hover:-translate-x-1 transition-transform" />
        Back to Calculators
      </Link>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Form Section */}
        <div className="flex-1">
          <Card className="p-6 md:p-8 rounded-[2rem] border-pink-100 shadow-xl shadow-pink-500/5 bg-white overflow-hidden relative">
            <div className="absolute top-0 right-0 p-8 opacity-5">
              <Calendar size={120} className="text-pink-600" />
            </div>
            
            <div className="relative">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-pink-50 flex items-center justify-center text-pink-600">
                  <CalendarCheck size={24} />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">Cycle Details</h2>
                  <p className="text-slate-500 text-sm">Enter your dates for prediction</p>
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
                    className="h-12 rounded-xl border-slate-200 focus:border-pink-300 focus:ring-pink-100 transition-all"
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
                      Average cycle length (days)
                    </label>
                    <Input 
                      type="number" 
                      {...register("cycleLength", { valueAsNumber: true })}
                      placeholder="e.g. 28"
                      className="h-12 rounded-xl border-slate-200 focus:border-pink-300 focus:ring-pink-100 transition-all"
                    />
                    {errors.cycleLength && (
                      <p className="text-rose-500 text-xs mt-1 flex items-center gap-1">
                        <AlertCircle size={12} /> {errors.cycleLength.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700 ml-1">
                      Number of future cycles
                    </label>
                    <select 
                      {...register("predictionCount", { valueAsNumber: true })}
                      className="w-full h-12 px-3 rounded-xl border border-slate-200 focus:border-pink-300 focus:ring-4 focus:ring-pink-100 bg-white text-sm outline-none transition-all appearance-none cursor-pointer"
                    >
                      {[3, 4, 5, 6].map(n => (
                        <option key={n} value={n}>{n} cycles</option>
                      ))}
                    </select>
                  </div>
                </div>

                <Button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="w-full h-14 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white font-bold text-lg shadow-lg shadow-pink-200 transition-all active:scale-[0.98]"
                >
                  {isSubmitting ? <RefreshCw className="animate-spin mr-2" /> : "Calculate My Cycle"}
                </Button>
              </form>
            </div>
          </Card>

          <div className="mt-8 p-4 bg-blue-50/50 rounded-2xl border border-blue-100 flex gap-3">
            <Info className="text-blue-500 shrink-0 mt-0.5" size={18} />
            <p className="text-xs text-blue-700 leading-relaxed italic">
              This calculator provides estimates only and should not be used as a substitute for professional medical advice or as a method of birth control.
            </p>
          </div>
        </div>

        {/* Result Section */}
        <div className="flex-1">
          <AnimatePresence mode="wait">
            {!predictions ? (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="h-full min-h-[400px] rounded-[2rem] border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-center p-8 bg-slate-50/30"
              >
                <div className="w-20 h-20 bg-white rounded-3xl shadow-sm flex items-center justify-center text-slate-300 mb-4">
                  <RefreshCw size={32} />
                </div>
                <h3 className="text-xl font-bold text-slate-400">Waiting for details</h3>
                <p className="text-slate-400 max-w-xs mt-2 text-sm">
                  Complete the form to see your predicted cycle dates and fertility windows.
                </p>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-6"
              >
                {/* Highlighted Next Period */}
                <Card className="p-8 rounded-[2rem] bg-gradient-to-br from-pink-500 to-rose-600 text-white border-none shadow-2xl shadow-pink-200 relative overflow-hidden">
                  <div className="absolute -bottom-8 -left-8 opacity-10">
                    <Heart size={180} fill="currentColor" />
                  </div>
                  
                  <div className="relative">
                    <div className="flex justify-between items-start mb-8">
                      <div>
                        <p className="text-pink-100 font-medium text-sm mb-1 uppercase tracking-wider">Next Expected Period</p>
                        <h3 className="text-4xl font-black">{format(predictions.nextPeriod, "dd MMMM yyyy")}</h3>
                      </div>
                      <div className="bg-white/20 backdrop-blur-md px-4 py-2 rounded-xl text-xs font-bold uppercase border border-white/30">
                        {predictions.daysUntil === 0 ? "Today!" : `${predictions.daysUntil} Days Left`}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-white/10 backdrop-blur-sm p-4 rounded-2xl border border-white/10">
                        <div className="flex items-center gap-2 mb-2 text-pink-100">
                          <Clock size={16} />
                          <span className="text-[10px] font-bold uppercase">Status</span>
                        </div>
                        <p className="text-sm font-bold">
                          {predictions.daysUntil < 0 ? "Overdue" : "On Track"}
                        </p>
                      </div>
                      <div className="bg-white/10 backdrop-blur-sm p-4 rounded-2xl border border-white/10">
                        <div className="flex items-center gap-2 mb-2 text-pink-100">
                          <Heart size={16} />
                          <span className="text-[10px] font-bold uppercase">Cycle Tip</span>
                        </div>
                        <p className="text-sm font-bold">Stay Hydrated</p>
                      </div>
                    </div>
                  </div>
                </Card>

                {predictions.warning && (
                    <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 flex gap-3 text-amber-800">
                        <AlertCircle className="shrink-0 mt-0.5" size={18} />
                        <p className="text-xs font-medium leading-relaxed">{predictions.warning}</p>
                    </div>
                )}

                {/* Future Cycles List */}
                <div className="space-y-4">
                  <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2 ml-1">
                    Upcoming Cycles <div className="h-1 flex-1 bg-slate-100 rounded-full" />
                  </h4>
                  <div className="grid grid-cols-1 gap-3">
                    {predictions.futureDates.map((date, idx) => (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="p-4 bg-white rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between group hover:border-pink-200 transition-all"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-pink-50 group-hover:text-pink-500 transition-colors">
                            <Calendar size={18} />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-900">{format(date, "EEEE, dd MMM")}</p>
                            <p className="text-[10px] text-slate-500 font-medium">{format(date, "yyyy")}</p>
                          </div>
                        </div>
                        <ChevronRight size={18} className="text-slate-300 group-hover:text-pink-400 transition-all" />
                      </motion.div>
                    ))}
                  </div>
                </div>

                <Button 
                    variant="ghost" 
                    onClick={() => setPredictions(null)}
                    className="w-full text-slate-400 hover:text-pink-600 hover:bg-pink-50 rounded-xl transition-all"
                >
                    Clear results and start over
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
