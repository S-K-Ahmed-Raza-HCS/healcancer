"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Calendar, 
  Info, 
  RefreshCw, 
  HeartPulse,
  TestTube, 
  AlertCircle,
  CalendarDays,
  Search,
  ChevronRight,
  Clock
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { format, addDays, isBefore, startOfToday, parseISO, subDays } from 'date-fns';
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from 'framer-motion';

const implantationSchema = z.object({
  ovulationDate: z.string().min(1, "Please select your ovulation date"),
  optionalLMP: z.string().optional(),
});

type ImplantationFormData = z.infer<typeof implantationSchema>;

export default function ImplantationCalculatorPage() {
  const [results, setResults] = useState<{
    start: Date;
    end: Date;
    testDate: Date;
    daysUntilTest: number;
    isOld: boolean;
  } | null>(null);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ImplantationFormData>({
    resolver: zodResolver(implantationSchema) as any,
  });

  const onSubmit = (data: ImplantationFormData) => {
    const ovulation = parseISO(data.ovulationDate);
    const today = startOfToday();

    const start = addDays(ovulation, 6);
    const end = addDays(ovulation, 12);
    const testDate = addDays(ovulation, 10);
    
    setResults({
      start,
      end,
      testDate,
      daysUntilTest: differenceInDays(testDate, today),
      isOld: isBefore(ovulation, subDays(today, 60))
    });
  };

  const differenceInDays = (d1: Date, d2: Date) => {
    return Math.ceil((d1.getTime() - d2.getTime()) / (1000 * 3600 * 24));
  };

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto">
      <Link 
        href="/patient/dashboard/calculators"
        className="flex items-center text-sm text-slate-500 hover:text-indigo-600 mb-8 transition-colors group w-fit"
      >
        <ArrowLeft size={18} className="mr-2 group-hover:-translate-x-1 transition-transform" />
        Back to Calculators
      </Link>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Form Section */}
        <div className="flex-1">
          <Card className="p-6 md:p-8 rounded-[2rem] border-indigo-100 shadow-xl shadow-indigo-500/5 bg-white overflow-hidden relative">
            <div className="absolute top-0 right-0 p-8 opacity-5">
              <HeartPulse size={120} className="text-indigo-600" />
            </div>
            
            <div className="relative">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                  <HeartPulse size={24} />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">Implantation</h2>
                  <p className="text-slate-500 text-sm">Track your journey after ovulation</p>
                </div>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 ml-1 flex items-center justify-between">
                    Estimated Ovulation Date
                    <Link 
                        href="/patient/dashboard/calculators/ovulation"
                        className="text-[10px] text-indigo-500 hover:underline flex items-center gap-1 font-bold"
                    >
                        <Search size={10} /> Not sure? Use our tracker
                    </Link>
                  </label>
                  <Input 
                    type="date" 
                    {...register("ovulationDate")}
                    className="h-12 rounded-xl border-slate-200 focus:border-indigo-300 focus:ring-indigo-100 transition-all"
                  />
                  {errors.ovulationDate && (
                    <p className="text-rose-500 text-xs mt-1 flex items-center gap-1">
                      <AlertCircle size={12} /> {errors.ovulationDate.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 ml-1">
                    Last Period Date (Optional)
                  </label>
                  <Input 
                    type="date" 
                    {...register("optionalLMP")}
                    className="h-12 rounded-xl border-slate-200 focus:border-indigo-300 focus:ring-indigo-100 transition-all opacity-80"
                  />
                </div>

                <Button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="w-full h-14 rounded-2xl bg-gradient-to-r from-indigo-500 to-blue-500 hover:from-indigo-600 hover:to-blue-600 text-white font-bold text-lg shadow-lg shadow-indigo-200 transition-all active:scale-[0.98]"
                >
                  {isSubmitting ? <RefreshCw className="animate-spin mr-2" /> : "Estimate Window"}
                </Button>
              </form>
            </div>
          </Card>

          <div className="mt-8 p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100 flex gap-3">
            <Info className="text-indigo-500 shrink-0 mt-0.5" size={18} />
            <p className="text-xs text-indigo-700 leading-relaxed italic">
                Implantation typically occurs 6-12 days after ovulation. The timing can vary for every individual.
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
                <h3 className="text-xl font-bold text-slate-400">Timelines await</h3>
                <p className="text-slate-400 max-w-xs mt-2 text-sm">
                  Enter your ovulation date to see when implantation is most likely to happen and when to take a test.
                </p>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-6"
              >
                {/* Highlighted Test Date */}
                <Card className="p-8 rounded-[2rem] bg-gradient-to-br from-indigo-500 to-blue-700 text-white border-none shadow-2xl shadow-indigo-200 relative overflow-hidden">
                  <div className="absolute -bottom-8 -right-8 opacity-10">
                    <TestTube size={180} fill="currentColor" />
                  </div>
                  
                  <div className="relative">
                    <p className="text-indigo-100 font-medium text-xs mb-2 uppercase tracking-widest">Earliest Reliable Test Date</p>
                    <h3 className="text-4xl font-black mb-1">{format(results.testDate, "MMMM dd, yyyy")}</h3>
                    <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md px-4 py-1.5 rounded-full text-[10px] font-bold uppercase mt-4">
                        <Clock size={12} />
                        {results.daysUntilTest > 0 ? `${results.daysUntilTest} Days to go` : "Available Now"}
                    </div>
                  </div>
                </Card>

                {results.isOld && (
                    <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 flex gap-3 text-amber-800">
                        <AlertCircle className="shrink-0 mt-0.5" size={18} />
                        <p className="text-xs font-medium leading-relaxed italic">
                            The dates provided are more than 2 months old. Please ensure you are entering dates from your current cycle.
                        </p>
                    </div>
                )}

                {/* Timeline View */}
                <div className="p-8 bg-white rounded-[2rem] border border-indigo-50 shadow-sm">
                  <h4 className="text-sm font-bold text-slate-900 mb-8 flex items-center gap-2">
                    <CalendarDays size={18} className="text-indigo-500" />
                    Implantation Window
                  </h4>
                  
                  <div className="space-y-12 relative before:absolute before:left-[19px] before:top-4 before:bottom-4 before:w-0.5 before:bg-slate-100">
                    {/* Window Start */}
                    <div className="flex items-start gap-6 relative">
                        <div className="w-10 h-10 rounded-2xl bg-white border-2 border-indigo-500 shadow-lg shadow-indigo-100 flex items-center justify-center z-10">
                            <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest mb-1">Window Starts</p>
                            <p className="text-lg font-bold text-slate-800">{format(results.start, "EEEE, MMM dd")}</p>
                            <p className="text-xs text-slate-400 mt-1 font-medium">Likely start of implantation</p>
                        </div>
                    </div>

                    {/* Window End */}
                    <div className="flex items-start gap-6 relative">
                        <div className="w-10 h-10 rounded-2xl bg-white border-2 border-slate-200 shadow-sm flex items-center justify-center z-10">
                            <div className="w-2 h-2 rounded-full bg-slate-300" />
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Window Ends</p>
                            <p className="text-lg font-bold text-slate-800">{format(results.end, "EEEE, MMM dd")}</p>
                            <p className="text-xs text-slate-400 mt-1 font-medium">Estimated completion</p>
                        </div>
                    </div>
                  </div>
                </div>

                <Button 
                    variant="ghost" 
                    onClick={() => setResults(null)}
                    className="w-full text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
                >
                    Reset and retry
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
