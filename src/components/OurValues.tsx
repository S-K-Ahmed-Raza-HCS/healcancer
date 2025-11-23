import React from 'react';
import { ClipboardCheck, Heart, HandHeart } from 'lucide-react';

const values = [
  {
    title: "Proactive",
    icon: ClipboardCheck,
    description: "We stay ahead of the curve, anticipating needs and actively seeking solutions. By being proactive we can provide timely support and interventions that enhance the wellbeing and outcomes of those affected by cancer."
  },
  {
    title: "Compassionate",
    icon: Heart,
    description: "We support people with empathy, kindness and understanding, recognising the unique emotional and physical struggles they face. We create a safe and supportive space where patients and their loved ones can express their concerns and fears."
  },
  {
    title: "Empowering",
    icon: HandHeart,
    description: "We empower people to make informed decisions, take control of their wellbeing and find strength in themselves. We empower patients to navigate their journey with confidence, promoting autonomy and self-advocacy."
  }
];

export default function OurValues() {
  return (
    <section className="bg-[#9cdad6] py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-3xl md:text-5xl font-black text-slate-900 text-center mb-16 tracking-tight">
          Our values
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {values.map((value, index) => (
            <div key={index} className="bg-white rounded-lg p-8 flex flex-col items-center text-center shadow-sm h-full">
              {/* Icon Circle */}
              <div className="mb-6 relative">
                <div className="w-24 h-24 rounded-full border-2 border-pink-300 flex items-center justify-center">
                  <value.icon className="w-12 h-12 text-slate-900" strokeWidth={1.5} />
                </div>
                {/* Decorative offset circle effect if needed, but simple border matches image well */}
              </div>

              <h3 className="text-xl font-bold text-slate-900 mb-6">
                {value.title}
              </h3>

              <p className="text-slate-700 leading-relaxed text-sm font-medium">
                {value.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
