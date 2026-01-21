import React from 'react';
import Image from 'next/image';

export default function CaseStudy() {
  return (
    <section className="bg-white py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <div>
            <p className="text-slate-600 text-sm font-medium mb-3 uppercase tracking-wide">
              Healthcare Provider Case study
            </p>
            <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-8 tracking-tight">
              Amethyst Radiotherapy
            </h2>
            
            <blockquote className="space-y-6">
              <p className="text-lg md:text-xl text-slate-700 leading-relaxed">
                "Our partnership with Heal Cancer and Amethyst has been invaluable, enabling us to manage caseloads efficiently while ensuring that every patient receives the highest quality, focused treatment they deserve."
              </p>
              
              <footer>
                <div className="font-bold text-slate-900 text-lg">
                  Gretchen Tenorio,
                </div>
                <div className="font-bold text-slate-900 text-lg">
                  Amethyst Clinical Operations Manager
                </div>
              </footer>
            </blockquote>
          </div>

          {/* Right Logo */}
          <div className="flex justify-center md:justify-end">
            {/* Placeholder for Amethyst Logo - using a text representation for now as we don't have the asset */}
            <div className="flex items-center gap-3">
              <div className="w-16 h-16 rounded-full bg-purple-100 flex items-center justify-center">
                <div className="w-12 h-12 rounded-full border-2 border-purple-500 flex items-center justify-center">
                   <div className="w-1 h-1 bg-purple-500 rounded-full"></div>
                </div>
              </div>
              <div className="flex flex-col">
                <span className="text-4xl font-normal text-purple-900 tracking-tight">Amethyst</span>
                <span className="text-sm font-bold text-teal-500 tracking-[0.3em] uppercase">Radiotherapy</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
