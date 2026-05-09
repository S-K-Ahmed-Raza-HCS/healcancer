"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Calendar, 
  Info, 
  RefreshCw, 
  Scan,
  Clock, 
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Activity,
  Layers,
  ChevronRight,
  Zap,
  FlaskConical
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { format, addDays, isBefore, startOfToday, parseISO, differenceInDays } from 'date-fns';
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from 'framer-motion';

const ultrasoundSchema = z.object({
  inputMode: z.enum(["GA", "CRL"]),
  scanDate: z.string().min(1, "Scan date is required"),
  weeks: z.number().min(5).max(40).optional(),
  days: z.number().min(0).max(6).optional(),
  crl: z.number().min(1).max(100).optional(),
}).refine((data) => {
  if (data.inputMode === "GA") return data.weeks !== undefined;
  if (data.inputMode === "CRL") return data.crl !== undefined;
  return true;
}, { message: "Value is required", path: ["weeks"] });

type UltrasoundFormData = z.infer<typeof ultrasoundSchema>;

export default function UltrasoundDueDatePage() {
  const [results, setResults] = useState<{
    edd: Date;
    currentWeeks: number;
    currentDays: number;
    scanGAWeeks: number;
    scanGADays: number;
    isCrlRangeWarning: boolean;
  } | null>(null);

  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm<UltrasoundFormData>({
    resolver: zodResolver(ultrasoundSchema) as any,
    defaultValues: {
      inputMode: "GA",
      weeks: 10,
      days: 0,
    }
  });

  const inputMode = watch("inputMode");

  const onSubmit = (data: UltrasoundFormData) => {
    const scanDate = parseISO(data.scanDate);
    const today = startOfToday();
    let gaDaysAtScan: number;

    if (data.inputMode === "GA") {
      gaDaysAtScan = (data.weeks || 0) * 7 + (data.days || 0);
    } else {
      // Robinson formula for CRL (mm) to GA (days): 8.052 * sqrt(CRL) + 23.73
      gaDaysAtScan = 8.052 * Math.sqrt(data.crl || 0) + 23.73;
    }

    const edd = addDays(scanDate, 280 - gaDaysAtScan);
    
    // Calculate current GA: today - (EDD - 280)
    const conceptionDate = addDays(edd, -280);
    const currentTotalDays = differenceInDays(today, conceptionDate);
    
    setResults({
      edd,
      currentWeeks: Math.floor(currentTotalDays / 7),
      currentDays: currentTotalDays % 7,
      scanGAWeeks: Math.floor(gaDaysAtScan / 7),
      scanGADays: Math.round(gaDaysAtScan % 7),
      isCrlRangeWarning: data.inputMode === "CRL" && (gaDaysAtScan < 56 || gaDaysAtScan > 91) // Not 8-13 weeks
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
              <Scan size={120} className="text-emerald-600" />
            </div>
            
            <div className="relative">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600">
                  <FlaskConical size={24} />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">Scan Dating</h2>
                  <p className="text-slate-500 text-sm">Calculate EDD from ultrasound</p>
                </div>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                {/* Mode Toggle */}
                <div className="flex p-1 bg-slate-100 rounded-2xl mb-8">
                    <button
                        type="button"
                        onClick={() => setValue("inputMode", "GA")}
                        className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-bold transition-all ${inputMode === "GA" ? "bg-white text-emerald-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
                    >
                        <Clock size={14} /> Gestational Age
                    </button>
                    <button
                        type="button"
                        onClick={() => setValue("inputMode", "CRL")}
                        className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-bold transition-all ${inputMode === "CRL" ? "bg-white text-emerald-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
                    >
                        <Activity size={14} /> CRL (mm)
                    </button>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 ml-1">Scan Date</label>
                  <Input 
                    type="date" 
                    {...register("scanDate")}
                    className="h-12 rounded-xl border-slate-200 focus:border-emerald-300 focus:ring-emerald-100 transition-all"
                  />
                  {errors.scanDate && (
                    <p className="text-rose-500 text-xs mt-1 flex items-center gap-1">
                      <AlertCircle size={12} /> {errors.scanDate.message}
                    </p>
                  )}
                </div>

                <AnimatePresence mode="wait">
                    {inputMode === "GA" ? (
                        <motion.div 
                            key="ga"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="grid grid-cols-2 gap-4"
                        >
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-700 ml-1">Weeks</label>
                                <Input 
                                    type="number" 
                                    {...register("weeks", { valueAsNumber: true })}
                                    className="h-12 rounded-xl border-slate-200 focus:border-emerald-300 focus:ring-emerald-100 transition-all"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-700 ml-1">Days</label>
                                <Input 
                                    type="number" 
                                    {...register("days", { valueAsNumber: true })}
                                    className="h-12 rounded-xl border-slate-200 focus:border-emerald-300 focus:ring-emerald-100 transition-all"
                                />
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div 
                            key="crl"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="space-y-2"
                        >
                            <label className="text-sm font-semibold text-slate-700 ml-1">Crown-Rump Length (mm)</label>
                            <Input 
                                type="number" 
                                {...register("crl", { valueAsNumber: true })}
                                placeholder="e.g. 65"
                                className="h-12 rounded-xl border-slate-200 focus:border-emerald-300 focus:ring-emerald-100 transition-all"
                            />
                            {errors.crl && (
                                <p className="text-rose-500 text-xs mt-1 flex items-center gap-1">
                                <AlertCircle size={12} /> {errors.crl.message}
                                </p>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>

                <Button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="w-full h-14 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-bold text-lg shadow-lg shadow-emerald-200 transition-all active:scale-[0.98]"
                >
                  {isSubmitting ? <RefreshCw className="animate-spin mr-2" /> : "Calculate Ultrasound EDD"}
                </Button>
              </form>
            </div>
          </Card>

          <div className="mt-8 p-4 bg-emerald-50/50 rounded-2xl border border-emerald-100 flex gap-3">
            <Info className="text-emerald-600 shrink-0 mt-0.5" size={18} />
            <p className="text-xs text-emerald-700 leading-relaxed italic">
                Ultrasound dating is generally more accurate than LMP, especially when performed in the first trimester (8–13 weeks).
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
                  <Scan size={32} />
                </div>
                <h3 className="text-xl font-bold text-slate-400">Clinical dating results</h3>
                <p className="text-slate-400 max-w-xs mt-2 text-sm">
                  Enter your scan findings to determine your clinical due date and current gestational age.
                </p>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-6"
              >
                {/* Result Hero Card */}
                <Card className="p-8 rounded-[2rem] bg-gradient-to-br from-emerald-600 to-emerald-700 text-white border-none shadow-2xl shadow-emerald-200 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 opacity-10">
                        <CheckCircle2 size={120} fill="currentColor" />
                    </div>
                    <div className="relative">
                        <p className="text-emerald-100 font-bold text-xs mb-2 uppercase tracking-widest">Ultrasound Due Date</p>
                        <h3 className="text-4xl font-black mb-1">{format(results.edd, "MMMM dd, yyyy")}</h3>
                        
                        <div className="mt-8 pt-6 border-t border-white/10 flex items-center justify-between">
                            <div>
                                <p className="text-[10px] font-black uppercase opacity-70 mb-1 tracking-tighter">Current GA</p>
                                <p className="text-2xl font-black">{results.currentWeeks}w {results.currentDays}d</p>
                            </div>
                            <div className="bg-white/20 backdrop-blur-md px-4 py-2 rounded-xl text-xs font-bold uppercase">
                                Clinical Standard
                            </div>
                        </div>
                    </div>
                </Card>

                {results.isCrlRangeWarning && (
                    <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 flex gap-3 text-amber-800">
                        <AlertCircle className="shrink-0 mt-0.5" size={18} />
                        <p className="text-xs font-medium leading-relaxed italic">
                            CRL measurements are most accurate for dating between 8 and 13 weeks. Accuracy may vary outside this range.
                        </p>
                    </div>
                )}

                {/* Scan Info Summary */}
                <div className="p-6 bg-white rounded-[2rem] border border-slate-100 shadow-sm space-y-4">
                    <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                        <Calendar size={16} className="text-emerald-500" />
                        Scan Findings Summary
                    </h4>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-slate-50 rounded-2xl">
                            <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">GA at Scan</p>
                            <p className="text-lg font-black text-slate-800">{results.scanGAWeeks}w {results.scanGADays}d</p>
                        </div>
                        <div className="p-4 bg-slate-50 rounded-2xl">
                            <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Scan Date</p>
                            <p className="text-sm font-black text-slate-800">{format(parseISO(watch("scanDate")), "MMM dd, yyyy")}</p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-3">
                  <div className="p-4 bg-blue-50/50 rounded-2xl border border-blue-100 flex items-center gap-3">
                    <Info size={16} className="text-blue-500 shrink-0" />
                    <p className="text-[10px] text-blue-700 font-medium leading-normal">
                        If there is a difference of more than 7 days between LMP and ultrasound dating, clinical practice usually adopts the ultrasound date.
                    </p>
                  </div>
                </div>

                <Button 
                    variant="ghost" 
                    onClick={() => setResults(null)}
                    className="w-full text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all"
                >
                    New Calculation
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
