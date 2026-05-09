"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Calendar, 
  Info, 
  RefreshCw, 
  FlaskConical,
  Clock, 
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Activity,
  Layers,
  ChevronRight,
  Heart,
  Baby
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { format, addDays, isBefore, startOfToday, parseISO, differenceInDays } from 'date-fns';
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from 'framer-motion';

const ivfSchema = z.object({
  transferDate: z.string().min(1, "Transfer date is required"),
  embryoType: z.enum(["DAY_3", "DAY_5"]),
});

type IvfFormData = z.infer<typeof ivfSchema>;

export default function IvfDueDatePage() {
  const [results, setResults] = useState<{
    edd: Date;
    weeks: number;
    days: number;
    progress: number;
  } | null>(null);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<IvfFormData>({
    resolver: zodResolver(ivfSchema) as any,
    defaultValues: {
      embryoType: "DAY_5",
    }
  });

  const onSubmit = (data: IvfFormData) => {
    const transferDate = parseISO(data.transferDate);
    const today = startOfToday();

    // IVF Logic:
    // Day 5 Transfer: EDD = Transfer Date + 261 days
    // Day 3 Transfer: EDD = Transfer Date + 263 days
    let edd: Date;
    if (data.embryoType === "DAY_5") {
      edd = addDays(transferDate, 261);
    } else {
      edd = addDays(transferDate, 263);
    }

    // Conception Date = EDD - 280 days
    const conceptionDate = addDays(edd, -280);
    const totalDays = differenceInDays(today, conceptionDate);
    const weeks = Math.floor(totalDays / 7);
    const days = totalDays % 7;

    setResults({
      edd,
      weeks,
      days,
      progress: Math.min(Math.max((totalDays / 280) * 100, 0), 100)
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
              <FlaskConical size={120} className="text-purple-600" />
            </div>
            
            <div className="relative">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-12 h-12 rounded-2xl bg-purple-50 flex items-center justify-center text-purple-600">
                  <FlaskConical size={24} />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">IVF / FET Dating</h2>
                  <p className="text-slate-500 text-sm">Calculate due date from transfer</p>
                </div>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 ml-1">
                    Embryo transfer date
                  </label>
                  <Input 
                    type="date" 
                    {...register("transferDate")}
                    className="h-12 rounded-xl border-slate-200 focus:border-purple-300 focus:ring-purple-100 transition-all"
                  />
                  {errors.transferDate && (
                    <p className="text-rose-500 text-xs mt-1 flex items-center gap-1">
                      <AlertCircle size={12} /> {errors.transferDate.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 ml-1">
                    Embryo age at transfer
                  </label>
                  <select 
                    {...register("embryoType")}
                    className="w-full h-12 px-3 rounded-xl border border-slate-200 focus:border-purple-300 focus:ring-4 focus:ring-purple-100 bg-white text-sm outline-none transition-all appearance-none cursor-pointer font-medium"
                  >
                    <option value="DAY_3">Day 3 Embryo</option>
                    <option value="DAY_5">Day 5 (Blastocyst)</option>
                  </select>
                </div>

                <Button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="w-full h-14 rounded-2xl bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600 text-white font-bold text-lg shadow-lg shadow-purple-200 transition-all active:scale-[0.98]"
                >
                  {isSubmitting ? <RefreshCw className="animate-spin mr-2" /> : "Calculate IVF Due Date"}
                </Button>
              </form>
            </div>
          </Card>

          <div className="mt-8 p-4 bg-purple-50/50 rounded-2xl border border-purple-100 flex gap-3">
            <Info className="text-purple-500 shrink-0 mt-0.5" size={18} />
            <p className="text-xs text-purple-700 leading-relaxed italic">
                IVF dating is considered more precise than LMP-based methods because the exact date of transfer and embryo age are known.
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
                <h3 className="text-xl font-bold text-slate-400">IVF milestone tracking</h3>
                <p className="text-slate-400 max-w-xs mt-2 text-sm">
                  Enter your transfer details to get a definitive due date and gestational age summary.
                </p>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-6"
              >
                {/* EDD Hero Card */}
                <Card className="p-8 rounded-[2rem] bg-gradient-to-br from-purple-600 to-indigo-700 text-white border-none shadow-2xl shadow-purple-200 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 opacity-10">
                        <CheckCircle2 size={120} fill="currentColor" />
                    </div>
                    <div className="relative">
                        <p className="text-purple-100 font-bold text-xs mb-2 uppercase tracking-widest">IVF Estimated Due Date</p>
                        <h3 className="text-4xl font-black mb-1">{format(results.edd, "MMMM dd, yyyy")}</h3>
                        
                        <div className="mt-8 pt-6 border-t border-white/10 flex items-center justify-between">
                            <div>
                                <p className="text-[10px] font-black uppercase opacity-70 mb-1 tracking-tighter">Current GA</p>
                                <p className="text-2xl font-black">{results.weeks}w {results.days}d</p>
                            </div>
                            <div className="bg-white/20 backdrop-blur-md px-4 py-2 rounded-xl text-xs font-bold uppercase">
                                Precision Dated
                            </div>
                        </div>
                    </div>
                </Card>

                {/* Progress Summary */}
                <Card className="p-6 md:p-8 rounded-[2rem] bg-white border border-slate-100 shadow-sm relative overflow-hidden group">
                    <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600">
                                <Activity size={20} />
                            </div>
                            <div>
                                <h4 className="text-sm font-bold text-slate-900 uppercase">Pregnancy Progress</h4>
                                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">Based on IVF conception</p>
                            </div>
                        </div>
                        <div className="text-right">
                             <span className="text-2xl font-black text-purple-600">{Math.round(results.progress)}%</span>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className="h-4 w-full bg-slate-100 rounded-full overflow-hidden p-1">
                            <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: `${results.progress}%` }}
                                className="h-full bg-gradient-to-r from-purple-500 to-indigo-600 rounded-full shadow-sm"
                            />
                        </div>
                        <div className="flex justify-between text-[10px] font-black text-slate-400 uppercase tracking-widest">
                            <span>Transfer</span>
                            <span>{results.weeks} Weeks Completed</span>
                            <span>Birth</span>
                        </div>
                    </div>
                </Card>

                {/* Additional Info */}
                <div className="grid grid-cols-1 gap-3">
                  <div className="p-5 bg-slate-50/50 rounded-2xl border border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-white shadow-sm flex items-center justify-center text-purple-500">
                            <Layers size={16} />
                        </div>
                        <span className="text-xs font-bold text-slate-600">Conception Date</span>
                    </div>
                    <span className="text-sm font-black text-slate-800">{format(addDays(results.edd, -280), "MMM dd, yyyy")}</span>
                  </div>
                </div>

                <div className="p-6 bg-purple-50/30 rounded-[2rem] border border-purple-100/50 flex gap-4 items-start">
                    <div className="w-8 h-8 rounded-lg bg-white shadow-sm flex items-center justify-center shrink-0">
                        <Heart size={14} className="text-rose-400" fill="currentColor" />
                    </div>
                    <p className="text-[11px] text-purple-800 font-medium leading-relaxed italic">
                        This calculation is specialized for IVF/FET procedures. Please consult your fertility specialist for official confirmation of these dates.
                    </p>
                </div>

                <Button 
                    variant="ghost" 
                    onClick={() => setResults(null)}
                    className="w-full text-slate-400 hover:text-purple-600 hover:bg-purple-50 rounded-xl transition-all"
                >
                    Reset Calculation
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
