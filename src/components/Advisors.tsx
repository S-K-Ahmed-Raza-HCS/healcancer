import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Montserrat } from "next/font/google";
import { getTranslations } from 'next-intl/server';
import { Linkedin, Award } from 'lucide-react';

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
});

export default async function Advisors() {
  const t = await getTranslations('Advisors');

  const advisors = [
    {
      name: t('sheenaJacob.name'),
      role: t('sheenaJacob.role'),
      company: "Heal Cancer Support",
      details: [
        t('sheenaJacob.detail1'),
        t('sheenaJacob.detail2')
      ],
      image: "/images/Sheena_Jacob.png",
      linkedin: "https://www.linkedin.com/in/sheena-jacob-341166263/"
    }
  ];

  return (
    <section 
      id="advisors" 
      className={`${montserrat.className} py-24 bg-gradient-to-b from-[#f8fafc] to-[#f0f9ff] overflow-hidden`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-20 relative">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-sky-200/20 blur-3xl rounded-full -z-10"></div>
          <h2 className="text-sm font-bold text-sky-600 tracking-[0.2em] uppercase mb-4 flex items-center justify-center gap-2">
            <Award className="w-4 h-4" />
            {t('subtitle')}
          </h2>
          <p className="text-4xl md:text-6xl font-black text-slate-900 tracking-tight leading-none">
            {t('title')}
          </p>
        </div>

        <div className="flex flex-col items-center">
          {advisors.map((advisor, index) => (
            <div 
              key={index}
              className="group relative bg-white rounded-[2rem] sm:rounded-[2.5rem] p-6 sm:p-10 md:p-16 flex flex-col items-center text-center gap-8 sm:gap-12 max-w-4xl shadow-[0_32px_64px_-12px_rgba(15,23,42,0.08)] border border-slate-100 hover:border-sky-100 transition-all duration-500 mx-auto"
            >
              {/* Profile Image with Presence Ring */}
              <div className="relative w-48 h-48 sm:w-64 sm:h-64 md:w-80 md:h-80">
                <div className="absolute inset-0 bg-sky-100 rounded-[2rem] sm:rounded-[2.5rem] transition-transform duration-700"></div>
                <div className="absolute inset-0 bg-white rounded-[2rem] sm:rounded-[2.5rem] border border-slate-100 shadow-sm z-10">
                  <div className="relative w-full h-full rounded-[1.75rem] sm:rounded-[2.25rem] overflow-hidden m-0">
                    <Image
                      src={advisor.image}
                      alt={advisor.name}
                      width={400}
                      height={400}
                      className="w-full h-full object-cover"
                      priority
                    />
                  </div>
                </div>
                {/* Badge/Icon Overlay */}
                <Link 
                  href={advisor.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="absolute -bottom-2 -right-2 sm:-bottom-4 sm:-right-4 w-10 h-10 sm:w-12 sm:h-12 bg-white rounded-xl sm:rounded-2xl shadow-xl flex items-center justify-center z-20 border border-slate-50 hover:scale-110 transition-transform duration-300 group/link"
                >
                  <div className="w-7 h-7 sm:w-8 sm:h-8 bg-sky-600 rounded-lg sm:rounded-xl flex items-center justify-center group-hover/link:bg-sky-700 transition-colors">
                    <Linkedin className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white fill-current" />
                  </div>
                </Link>
              </div>

              <div className="flex flex-col items-center w-full max-w-3xl z-10">
                {/* Identity Block */}
                <div className="w-full">
                  <h3 className="text-2xl sm:text-3xl md:text-5xl font-black text-slate-900 mb-4 sm:mb-6 tracking-tight flex flex-col items-center gap-2">
                    <span className="relative inline-block leading-tight">
                      {advisor.name}
                    </span>
                  </h3>
                  
                  <div className="inline-flex flex-col items-center gap-2">
                    <span className="px-4 py-1.5 sm:px-6 sm:py-2 bg-sky-50 text-sky-700 text-xs sm:text-sm md:text-base font-bold uppercase tracking-[0.1em] sm:tracking-[0.15em] rounded-full border border-sky-100 mb-1 sm:mb-2">
                      {advisor.role}
                    </span>
                    <span className="text-slate-400 font-semibold tracking-wide text-[10px] sm:text-xs md:text-sm uppercase">
                       @ {advisor.company}
                    </span>
                  </div>
                </div>
                
                {/* Bio/Expertise Description */}
                <div className="mt-2 sm:mt-10 relative p-4 sm:p-4 bg-slate-50/50 rounded-2xl sm:rounded-3xl border border-slate-100/50 backdrop-blur-sm w-full">
                  <div className="space-y-4">
                    {advisor.details.map((detail, dIdx) => (
                      <p key={dIdx} className="text-base sm:text-lg md:text-xl text-slate-600 leading-relaxed font-semibold">
                        {detail}
                      </p>
                    ))}
                  </div>
                </div>
              </div>

              {/* Decorative elements */}
              <div className="absolute top-0 right-0 p-4 sm:p-8 opacity-5">
                <Award className="w-16 h-16 sm:w-24 sm:h-24 md:w-32 md:h-32 text-slate-900" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
