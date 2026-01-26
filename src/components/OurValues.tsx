import React from 'react';
import { Heart } from 'lucide-react';

const values = [
  {
    title: "Compassionate",
    icon: Heart,
    description: `At Heal Cancer Support, we believe that every person fighting cancer deserves clear information, fast access to treatment, and a compassionate team at their side — no matter where they live. We combine smart technology with experienced care navigators to deliver second opinions, symptom triage, medication reminders, and practical support that reduces delays, confusion, and out-of-pocket costs.
    Our platform uses AI to triage symptoms and flag urgent issues, automates reminders and access to affordable medicine options, and escalates complex needs to oncologists and local care teams. Whether you’re seeking a trustworthy second opinion, help managing side effects, or a step-by-step plan after treatment, Heal Cancer Support is built to guide patients and families through every stage — with empathy, clinical rigor, and a focus on accessibility across India.
`
  }
];

export default function OurValues() {
  return (
    <section id="our-values" className="bg-[#9cdad6] py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-3xl md:text-5xl font-black text-slate-900 text-center mb-16 tracking-tight">
          Our values
        </h2>

        <div className="grid grid-cols-1 gap-8 max-w-4xl mx-auto">
          {values.map((value, index) => (
            <div key={index} className="bg-white rounded-2xl p-8 md:p-12 flex flex-col items-center shadow-lg h-full transition-transform hover:scale-[1.01] duration-300">
              {/* Icon Circle */}
              <div className="mb-8 relative">
                <div className="w-24 h-24 rounded-full border-4 border-pink-200 bg-pink-50 flex items-center justify-center shadow-inner">
                  <value.icon className="w-10 h-10 text-slate-900" strokeWidth={1.5} />
                </div>
              </div>

              <h3 className="text-2xl md:text-3xl font-black text-slate-900 mb-8 text-center">
                {value.title}
              </h3>

              <div className="text-slate-700 space-y-6 text-lg leading-relaxed text-left w-full">
                {value.description.split('\n').filter(line => line.trim() !== '').map((paragraph, i) => (
                  <p key={i}>
                    {paragraph.trim()}
                  </p>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
