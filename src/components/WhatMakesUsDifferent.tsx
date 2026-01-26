import React from 'react';
import { Waypoints } from 'lucide-react';

const features = [
  {
    title: "Navigating the entire cancer pathway",
    icon: Waypoints,
    description: "Heal Cancer Support is not just a tech product — it’s a hybrid care model. Our AI speeds up routine tasks and ensures no urgent signal is missed; our human clinicians bring empathy, clinical judgment, and cultural understanding. We prioritize affordability, data privacy, and measurable outcomes — reducing unnecessary travel, lowering medication costs, and shortening time-to-treatment."
  },
  
];

export default function WhatMakesUsDifferent() {
  return (
    <section id="what-makes-us-different">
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
          <div className="gap-8 -mt-20 max-w-5xl mx-auto">
            {features.map((feature, index) => (
              <div key={index} className="bg-white rounded-2xl p-8 md:p-12 flex flex-col md:flex-row items-start gap-8 md:gap-32 shadow-lg h-full transition-transform hover:scale-[1.01] duration-300">
                <div className="flex-shrink-0 flex flex-col items-start md:w-1/3">
                  <div className="w-24 h-24 rounded-full border-4 border-pink-200 bg-pink-50 flex items-center justify-center shadow-inner mb-6">
                    <feature.icon className="w-10 h-10 text-slate-900" strokeWidth={1.5} />
                  </div>
                  <h3 className="text-2xl md:text-3xl font-black text-slate-900 leading-tight">
                    {feature.title}
                  </h3>
                </div>
                
                <div className="flex-1 text-left">
                  <div className="text-slate-700 space-y-6 text-lg leading-relaxed">
                    {feature.description.split('\n').filter(line => line.trim() !== '').map((paragraph, i) => (
                      <p key={i}>
                        {paragraph.trim()}
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
