import React from 'react';

export default function AboutHero() {
  return (
    <section id="about-hero" className="bg-[#f9a8d4] min-h-[calc(100vh-80px)] flex flex-col justify-center items-center relative overflow-hidden px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto text-center z-10">
        <h1 className="text-5xl md:text-7xl font-black text-slate-900 leading-tight tracking-tight mb-10">
          We're dedicated to driving <br />
          <span className="relative inline-block px-2">
            better outcomes
            <span className="absolute bottom-2 left-0 w-full h-1.5 bg-slate-900"></span>
          </span> for <br />
          patients
        </h1>
      </div>
    </section>
  );
}
