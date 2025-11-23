import React from 'react';
import Link from 'next/link';

export default function IndividualsHero() {
  return (
    <section id="individuals-hero" className="bg-[#9cdad6] min-h-screen flex flex-col justify-center items-center relative overflow-hidden px-4 sm:px-6 lg:px-8 pt-20">
      {/* Feedback Tab */}
      {/* <div className="fixed right-0 top-1/2 -translate-y-1/2 z-40 hidden md:flex">
        <div className="bg-[#FF5A5F] text-white font-semibold py-3 px-1 rounded-l-md shadow-md writing-vertical-rl text-sm cursor-pointer hover:bg-[#E0484D] transition-colors">
           Feedback
        </div>
      </div> */}

      {/* Content */}
      <div className="max-w-4xl mx-auto text-center z-10">
        <h1 className="text-5xl md:text-7xl font-black text-slate-900 leading-tight tracking-tight mb-12">
          Private cancer <br />
          support and <br />
          navigation
        </h1>
        
        <div className="flex justify-center">
          <Link
            href="#"
            className="bg-slate-800 text-white px-8 py-4 rounded-md font-bold text-lg hover:bg-slate-700 transition-colors shadow-lg"
          >
            View plans & pricing
          </Link>
        </div>
      </div>
    </section>
  );
}
