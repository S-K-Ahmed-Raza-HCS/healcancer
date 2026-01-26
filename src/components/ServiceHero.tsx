'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Activity, Globe, HeartPulse } from 'lucide-react';

export default function ServiceHero() {
  return (
    <div className="relative w-full min-h-[90vh] bg-slate-50 overflow-hidden flex items-center justify-center">
      
      {/* Background Gradient Mesh */}
      <div className="absolute inset-0 z-0 opacity-40">
        <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-sky-200 rounded-full blur-[100px] opacity-60 animate-pulse" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-pink-200 rounded-full blur-[100px] opacity-60 animate-pulse delay-1000" />
      </div>

      {/* Floating 3D-like Elements */}
      <div className="absolute inset-0 z-0 pointer-events-none">
         {/* Element 1: Floating DNA Helix representation (Abstract) */}
         <motion.div 
            initial={{ y: 0, rotate: 0 }}
            animate={{ y: [0, -20, 0], rotate: [0, 5, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-1/4 right-[10%] w-24 h-24 md:w-48 md:h-48 rounded-3xl bg-gradient-to-br from-sky-400 to-blue-600 shadow-2xl backdrop-blur-md opacity-80 border border-white/20 rotate-12 flex items-center justify-center"
         >
            <Activity className="text-white w-1/2 h-1/2 opacity-90" />
         </motion.div>

         {/* Element 2: Floating Sphere */}
         <motion.div 
            initial={{ y: 0, x: 0 }}
            animate={{ y: [0, 30, 0], x: [0, 10, 0] }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            className="absolute bottom-1/3 left-[5%] w-16 h-16 md:w-32 md:h-32 rounded-full bg-gradient-to-tr from-pink-400 to-rose-500 shadow-xl backdrop-blur-md opacity-80 border border-white/20 flex items-center justify-center"
         >
             <HeartPulse className="text-white w-1/2 h-1/2 opacity-90" />
         </motion.div>

         {/* Element 3: Glass Card */}
         <motion.div 
            initial={{ y: 0, rotate: 0 }}
            animate={{ y: [0, -15, 0], rotate: [0, -3, 0] }}
            transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 2 }}
            className="absolute top-1/3 left-[20%] w-20 h-20 md:w-40 md:h-40 rounded-2xl bg-white/30 shadow-lg backdrop-blur-xl border border-white/40 hidden lg:flex items-center justify-center"
         >
             <Globe className="text-slate-600 w-1/3 h-1/3" />
         </motion.div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center pt-20">
        <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
        >
            <span className="inline-block py-1 px-3 rounded-full bg-sky-100 text-sky-700 text-sm font-semibold tracking-wide mb-6 border border-sky-200 shadow-sm">
                Advanced Oncology Services
            </span>
            <h1 className="text-5xl md:text-7xl font-black text-slate-900 tracking-tight mb-8 leading-tight">
                Healthcare Reimagined with <br className="hidden md:block" />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-500 to-blue-600">AI Precision</span> & 
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-rose-500"> Human Touch</span>
            </h1>
        </motion.div>

        <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
            className="mt-4 max-w-2xl mx-auto text-xl text-slate-600 leading-relaxed"
        >
            We combine cutting-edge artificial intelligence with evidence-based medical expertise to provide comprehensive, affordable, and personalized cancer care for every patient.
        </motion.p>
        
        <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
            className="mt-10 flex justify-center gap-4"
        >
            <button className="group relative px-8 py-4 bg-sky-600 text-white text-lg font-bold rounded-full shadow-lg hover:bg-sky-500 transition-all duration-300 hover:shadow-sky-500/25 ring-offset-2 focus:ring-2 ring-sky-500 overflow-hidden">
                <span className="relative z-10 flex items-center gap-2">
                    Explore Services <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-sky-400 to-blue-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </button>
            <button className="px-8 py-4 bg-white text-slate-700 text-lg font-bold rounded-full shadow-md hover:shadow-lg border border-slate-200 hover:border-slate-300 transition-all duration-300">
                Book Consultation
            </button>
        </motion.div>
      </div>
    </div>
  );
}
