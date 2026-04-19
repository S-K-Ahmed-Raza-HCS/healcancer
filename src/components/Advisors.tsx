import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Linkedin } from 'lucide-react';

const advisors = [
  {
    name: "Sheena Jacob, NP-PHC, MHA",
    role: "Chief Clinical Advisor, Heal Cancer Support",
    details: [
      "Nurse Practitioner, Women's Health, Science & Humans, Ontario, Canada.",
      "Adjunct Clinical Professor, Western University, Ontario, Canada."
    ],
    image: "/images/Sheena_Jacob.png",
    linkedin: "https://www.linkedin.com/in/sheena-jacob-03204929/"
  }
];

export default function Advisors() {
  return (
    <section id="advisors" className="py-24 bg-[#f0f9ff] overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-base font-semibold text-sky-600 tracking-wide uppercase">Expertise Behind Us</h2>
          <p className="mt-2 text-4xl font-extrabold text-slate-900 tracking-tight sm:text-5xl">
            Meet the Advisors
          </p>
        </div>

        <div className="flex flex-col items-center">
          {advisors.map((advisor, index) => (
            <div 
              key={index}
              className="group relative bg-white rounded-3xl p-8 md:p-12 flex flex-col md:flex-row items-center gap-10 max-w-4xl shadow-sm hover:shadow-md transition-shadow duration-300 border border-slate-100"
            >
              <div className="relative w-48 h-48 md:w-64 md:h-64 flex-shrink-0">
                <div className="absolute inset-0 bg-sky-100 rounded-2xl transform rotate-3 group-hover:rotate-6 transition-transform duration-300"></div>
                <div className="relative w-full h-full rounded-2xl overflow-hidden shadow-lg transform -rotate-3 group-hover:-rotate-0 transition-transform duration-300 border-2 border-white">
                  <Image
                    src={advisor.image}
                    alt={advisor.name}
                    fill
                    className="object-cover"
                  />
                </div>
              </div>

              <div className="flex-grow text-center md:text-left">
                <div className="flex flex-col md:flex-row md:items-center gap-2 mb-4">
                  <h3 className="text-2xl font-bold text-slate-900 leading-tight">
                    {advisor.name}
                  </h3>
                  <Link 
                    href={advisor.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center text-sky-600 hover:text-sky-700 transition-colors p-1"
                    aria-label={`${advisor.name}'s LinkedIn Profile`}
                  >
                    <Linkedin className="w-6 h-6" />
                  </Link>
                </div>
                
                <p className="text-lg font-semibold text-sky-700 mb-6">
                  {advisor.role}
                </p>
                
                <ul className="space-y-3 text-slate-600">
                  {advisor.details.map((detail, dIdx) => (
                    <li key={dIdx} className="flex items-start gap-3">
                      <span className="mt-1.5 flex-shrink-0 w-1.5 h-1.5 rounded-full bg-sky-400"></span>
                      <span className="text-base md:text-lg leading-relaxed">{detail}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
