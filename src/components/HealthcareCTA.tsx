import React from 'react';
import Link from 'next/link';

export default function HealthcareCTA() {
  return (
    <section className="bg-[#e6ed8e] py-24 px-4 sm:px-6 lg:px-8 text-center">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-3xl md:text-5xl font-black text-slate-900 mb-6 tracking-tight leading-tight">
          Find out how we can <br className="hidden md:block" />
          <span className="relative inline-block">
            complement your care
            <span className="absolute bottom-1 left-0 w-full h-1 bg-slate-900"></span>
          </span>
        </h2>
        
        <p className="text-lg md:text-xl text-slate-800 font-medium mb-10">
          We can help reduce pressure and add value
        </p>
        
        <div className="flex justify-center">
          <Link
            href="#"
            className="bg-slate-900 text-white px-8 py-3 rounded-md font-bold text-lg hover:bg-slate-800 transition-colors shadow-lg"
          >
            Talk to our team
          </Link>
        </div>
      </div>
    </section>
  );
}
