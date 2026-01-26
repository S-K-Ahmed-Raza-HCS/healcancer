'use client';

import React from 'react';
import { motion, Variants } from 'framer-motion';
import { Stethoscope, Microscope, HeartHandshake, ShieldCheck, Clock, Users } from 'lucide-react';

const services = [
  {
    title: "AI-Powered Pre-Diagnosis",
    description: "Upload your reports and get an instant AI-driven analysis to understand your condition before visiting a specialist.",
    icon: Stethoscope,
    color: "bg-blue-50 text-blue-600"
  },
  {
    title: "Second Opinion Network",
    description: "Get unbiased second opinions from top oncologists worldwide to confirm your diagnosis and treatment plan.",
    icon: Users,
    color: "bg-purple-50 text-purple-600"
  },
  {
    title: "Treatment Cost Estimator",
    description: "Transparent breakdown of potential treatment costs across different hospitals to help you plan finances.",
    icon: Clock,
    color: "bg-green-50 text-green-600"
  },
  {
    title: "Genetic Testing Guidance",
    description: "Understand your hereditary cancer risks with personalized genetic testing recommendations and counseling.",
    icon: Microscope,
    color: "bg-rose-50 text-rose-600"
  },
  {
    title: "Emotional & Mental Support",
    description: "Access professional counseling and support groups for patients and families navigating the cancer journey.",
    icon: HeartHandshake,
    color: "bg-amber-50 text-amber-600"
  },
  {
    title: "Data Privacy & Security",
    description: "Your medical data is encrypted and stored securely, ensuring complete confidentiality and ownership.",
    icon: ShieldCheck,
    color: "bg-cyan-50 text-cyan-600"
  }
];

const container: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const item: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 50 } }
};

export default function ServiceContent() {
  return (
    <section className="py-24 bg-white relative overflow-hidden">
      {/* Decorative Background Elements */}
      <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-96 h-96 bg-slate-50 rounded-full blur-3xl opacity-50 pointer-events-none" />
      <div className="absolute bottom-0 left-0 translate-y-1/2 -translate-x-1/2 w-96 h-96 bg-slate-50 rounded-full blur-3xl opacity-50 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tight mb-4">
            Our Core Services
          </h2>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
             Everything you need to navigate your cancer care journey with confidence and clarity.
          </p>
        </div>

        <motion.div 
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          {services.map((service, index) => (
            <motion.div 
              key={index} 
              variants={item}
              className="group relative bg-white rounded-3xl p-8 border border-slate-100 shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 overflow-hidden"
            >
              <div className={`absolute top-0 right-0 w-32 h-32 rounded-full -mr-10 -mt-10 transition-transform group-hover:scale-150 duration-500 opacity-20 ${service.color.split(' ')[0]}`} />
              
              <div className={`w-16 h-16 rounded-2xl ${service.color} flex items-center justify-center mb-6 relative z-10 shadow-sm group-hover:scale-110 transition-transform duration-300`}>
                <service.icon className="w-8 h-8" strokeWidth={1.5} />
              </div>
              
              <h3 className="text-2xl font-bold text-slate-900 mb-4 group-hover:text-blue-600 transition-colors">
                {service.title}
              </h3>
              
              <p className="text-slate-600 leading-relaxed group-hover:text-slate-700">
                {service.description}
              </p>
              
              <div className="mt-6 flex items-center text-sm font-semibold text-sky-600 opacity-0 group-hover:opacity-100 -translate-x-4 group-hover:translate-x-0 transition-all duration-300">
                Learn more <span className="ml-2">→</span>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
