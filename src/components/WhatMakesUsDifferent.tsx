import React from 'react';
import { Waypoints, Stethoscope, ShieldCheck } from 'lucide-react';

const features = [
  {
    title: "Navigating the entire cancer pathway",
    icon: Waypoints,
    description: "From screening to recovery, and return to work. We have nurses and support managers who specialise in palliative care providing expertise and compassion."
  },
  {
    title: "Single point of contact for patients",
    icon: Stethoscope,
    description: "Patients have a dedicated team providing a single point of contact through the pathway."
  },
  {
    title: "CQC regulated",
    icon: ShieldCheck,
    description: "Being regulated by the Care Quality Commission means we can provide clinical guidance to patients, and liaise with their care teams."
  }
];

export default function WhatMakesUsDifferent() {
  return (
    <section>
      {/* Top Section - Beige */}
      <div className="bg-[#ff8577] pt-20 pb-32 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tight">
            What makes us different?
          </h2>
        </div>
      </div>

      {/* Bottom Section - Coral/Salmon with overlapping cards */}
      <div className="bg-[#ff8577] pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Negative margin to pull cards up */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 -mt-20">
            {features.map((feature, index) => (
              <div key={index} className="bg-[#ffdcd6] rounded-lg p-8 flex flex-col items-center text-center shadow-md h-full">
                <div className="mb-6">
                  <feature.icon className="w-16 h-16 text-slate-900" strokeWidth={1.5} />
                </div>
                
                <h3 className="text-xl font-black text-slate-900 mb-4 leading-tight">
                  {feature.title}
                </h3>
                
                <p className="text-slate-800 text-sm font-medium leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
