import React from 'react';
import Image from 'next/image';
import Link from 'next/link';

export default function DedicatedSupport() {
  return (
    <section className="bg-[#f3efe5] py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto bg-white shadow-sm flex flex-col md:flex-row">
        {/* Left Image */}
        <div className="relative h-[400px] md:h-auto w-full md:w-1/2">
          <Image
            src="/images/img_2.webp"
            alt="Dedicated clinical support"
            fill
            className="object-cover"
          />
        </div>

        {/* Right Content */}
        <div className="w-full md:w-1/2 p-12 lg:p-16 flex flex-col justify-center">
          <h2 className="text-3xl font-black text-slate-900 mb-8 tracking-tight">
            Dedicated clinical support
          </h2>
          
          <div className="space-y-6 text-base text-slate-700 leading-relaxed font-medium">
            <p>
              Our Cancer Nurse Specialists advocate for you, helping you navigate NHS or private healthcare and providing clinical guidance.
            </p>
            <p>
              Our Cancer Support Managers offer a compassionate listening ear, however you are feeling, and help with day-to-day tasks.
            </p>
            <p>
              Your team is your single point of contact, on hand to support whenever you need help.
            </p>
          </div>

          <div className="mt-10">
            <Link
              href="#"
              className="inline-block bg-slate-900 text-white px-8 py-3 rounded-md font-bold text-lg hover:bg-slate-800 transition-colors shadow-lg"
            >
              View plans & pricing
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
