import React from 'react';

export default function AboutHero() {
  return (
    <section id="about-hero" className="bg-[#f9a8d4] min-h-[calc(100vh-80px)] flex items-center relative overflow-hidden px-4 sm:px-6 lg:px-8 py-20">
      <div className="max-w-7xl mx-auto w-full z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          
          {/* Left Side: Content */}
          <div className="text-left">
            <h1 className="text-3xl md:text-4xl font-black text-slate-900 leading-tight tracking-tight mb-8">
              Heal Cancer Support — Compassionate, tech based human centric affordable cancer care for every Indian family.
            </h1>
            
            <div className="space-y-6 text-sm md:text-sm text-slate-900 leading-relaxed font-medium">
              <p>
                At Heal Cancer Support, we believe that every person fighting cancer deserves clear information, fast access to treatment, and a compassionate team at their side — no matter where they live. We combine smart technology with experienced care navigators to deliver second opinions, symptom triage, medication reminders, and practical support that reduces delays, confusion, and out-of-pocket costs.
              </p>
              <p>
                Our platform uses AI to triage symptoms and flag urgent issues, automates reminders and access to affordable medicine options, and escalates complex needs to oncologists and local care teams. Whether you’re seeking a trustworthy second opinion, help managing side effects, or a step-by-step plan after treatment, Heal Cancer Support is built to guide patients and families through every stage — with empathy, clinical rigor, and a focus on accessibility across India.
              </p>
            </div>
            
            {/* Optional Buttons (placeholder based on reference) */}
            {/* <div className="flex gap-8 mt-10">
                 <button className="flex items-center font-bold text-slate-900 text-lg hover:underline decoration-2 underline-offset-4">
                    <span className="mr-2">→</span> Join Us
                 </button>
                 <button className="flex items-center font-bold text-slate-900 text-lg hover:underline decoration-2 underline-offset-4">
                    <span className="mr-2">→</span> Contact Us
                 </button>
            </div> */}
          </div>

          {/* Right Side: Blank for Image */}
          <div className="relative h-full min-h-[400px]">
             {/* This space is intentionally left blank for the user to add an image later */}
          </div>

        </div>
      </div>
    </section>
  );
}
