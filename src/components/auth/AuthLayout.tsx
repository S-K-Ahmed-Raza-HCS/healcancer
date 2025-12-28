'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Activity, Plus, Pill, HeartPulse } from 'lucide-react';

interface AuthLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle: string;
}

export default function AuthLayout({ children, title, subtitle }: AuthLayoutProps) {
  return (
    <div className="min-h-screen w-full relative overflow-hidden bg-gradient-to-br from-teal-50 via-blue-50 to-white flex items-center justify-center p-4">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Floating DNA/Pulse representations */}
        <motion.div
          animate={{
            y: [0, -20, 0],
            rotate: [0, 5, 0],
          }}
          transition={{
            duration: 5,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute top-20 left-[10%] opacity-20 text-teal-600"
        >
          <Activity size={120} />
        </motion.div>

        <motion.div
          animate={{
            y: [0, 30, 0],
            rotate: [0, -10, 0],
          }}
          transition={{
            duration: 7,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1
          }}
          className="absolute bottom-20 right-[10%] opacity-20 text-blue-600"
        >
          <HeartPulse size={150} />
        </motion.div>

         <motion.div
          animate={{
            x: [0, 30, 0],
            rotate: [0, 360],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute top-40 right-[20%] opacity-10 text-emerald-500"
        >
          <Plus size={80} />
        </motion.div>
        
        <motion.div
          animate={{
            x: [0, -40, 0],
            rotate: [0, -180],
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute bottom-40 left-[20%] opacity-15 text-cyan-500"
        >
          <Pill size={90} />
        </motion.div>
      </div>

      {/* Main Container */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-6xl flex flex-col md:flex-row items-stretch rounded-3xl overflow-hidden shadow-2xl bg-white/40 backdrop-blur-xl border border-white/50 z-10"
      >
        {/* Left Side - Hero/Branding (Hidden on mobile usually, or stacked) */}
        <div className="hidden md:flex flex-col justify-between w-full md:w-1/2 p-12 bg-gradient-to-br from-teal-600/90 to-blue-700/90 text-white relative overflow-hidden">
             
            <div className="relative z-10">
                <div className="mb-8">
                    <div className="h-12 w-12 bg-white/20 rounded-xl flex items-center justify-center mb-4 backdrop-blur-sm">
                        <HeartPulse size={32} className="text-white" />
                    </div>
                    <h1 className="text-4xl font-bold mb-2 tracking-tight">Reframe Cancer</h1>
                    <p className="text-teal-100 text-lg">Comprehensive Cancer Support</p>
                </div>
                
                <h2 className="text-3xl font-semibold mb-6 leading-tight">{title}</h2>
                <p className="text-teal-50/90 text-lg leading-relaxed">
                    {subtitle}
                </p>
            </div>

            {/* Abstract 3D shape decoration */}
            <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
            <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-blue-400/20 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2"></div>
        </div>

        {/* Right Side - Form */}
        <div className="w-full md:w-1/2 p-8 md:p-12 flex items-center justify-center bg-white/60">
            <div className="w-full max-w-sm">
                {children}
            </div>
        </div>
      </motion.div>
    </div>
  );
}
