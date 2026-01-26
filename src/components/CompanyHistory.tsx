"use client";

import React, { useEffect, useRef } from 'react';

const historyItems = [
  {
    year: "2012",
    title: "Heal Cancer founded",
    content: [
      "Heal Cancer was founded to serve a gap in support around cancer treatment. We saw opportunity to provide much needed continuous, holistic support.",
      "Heal Cancer (then known as Harley Street Concierge) initially helped people using private healthcare for their cancer treatment. Their dedicated Heal Cancer Nurse Specialist was there every step and provided comprehensive support and information on alternate treatment paths, using our relationship with oncologists to arrange second opinions."
    ]
  },
  {
    year: "2016",
    title: "Cancer support for employers",
    content: [
      "Our heritage allowed us to expand and offer cancer support services to employers looking to better support their people through cancer. The programmes support both people living with cancer, and their loved ones. Today Heal Cancer works with insurance, technology and software organisations covering over 1.1 million lives."
    ]
  },
  {
    year: "2022",
    title: "Personal, private cancer support",
    content: [
      "The COVID-19 pandemic put immense pressure on the healthcare system, resulting in the post-covid cancer backlog. Missed and delayed diagnosis have left gaps in support making more choice to access help even more crucial.",
      "In 2022, we launched private support for individuals for anyone diagnosed with cancer, or supporting a loved one through cancer."
    ]
  },
  {
    year: "2023",
    title: "Services for employers - from SMEs to large enterprises",
    content: [
      "In 2023, we evolved our services to help employers of all sizes offer comprehensive cancer support to all employees. Creating affordable plans makes cancer support accessible to any sized business, enabling enhanced employee wellbeing benefits and increasing the availability of support.",
      "Our service also acts as an affordable solution for employers without private medical insurance to provide expert NHS navigation through cancer."
    ]
  },
  {
    year: "2025",
    title: "Cancer screening",
    content: [
      "Early diagnosis gives the best chance of successful treatment. We're passionate about detecting more cancers at earlier stages, and developed our screening and support service to help with late diagnosis challenges in the UK.",
      "We launched an innovative approach to cancer screening, developing a screening platform that delivers personalised cancer risk, health guidance and screening eligibility. We offer screening tests for 6 common cancer types."
    ]
  }
];

export default function CompanyHistory() {
  const observerRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    observerRef.current = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-fade-up');
          entry.target.classList.remove('opacity-0', 'translate-y-10');
          observerRef.current?.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    });

    const elements = document.querySelectorAll('.history-card');
    elements.forEach((el) => observerRef.current?.observe(el));

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, []);

  return (
    <section id="company-history" className="bg-[#f3efe5] py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16 max-w-4xl mx-auto">
          <h2 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tight leading-tight">
            A history of over 10 years of exceptional support through cancer
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Left Column */}
          <div className="space-y-8">
            {historyItems.filter((_, i) => i % 2 === 0).map((item, index) => (
              <div 
                key={item.year} 
                className="history-card bg-white p-8 rounded-lg shadow-sm opacity-0 translate-y-10 transition-all duration-700 ease-out"
                style={{ transitionDelay: `${index * 100}ms` }}
              >
                <h3 className="text-xl font-bold text-slate-900 mb-6">
                  <span className="font-black">{item.year}</span> | {item.title}
                </h3>
                <div className="space-y-4 text-slate-700 text-sm font-medium leading-relaxed">
                  {item.content.map((paragraph, pIndex) => (
                    <p key={pIndex} dangerouslySetInnerHTML={{ 
                      __html: paragraph.replace(
                        /(Heal Cancer Nurse Specialist|Heal Cancer|cancer support services to employers|private support for individuals)/g, 
                        '<strong>$1</strong>'
                      ) 
                    }} />
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Right Column (Staggered start) */}
          <div className="space-y-8 md:mt-20">
            {historyItems.filter((_, i) => i % 2 !== 0).map((item, index) => (
              <div 
                key={item.year} 
                className="history-card bg-white p-8 rounded-lg shadow-sm opacity-0 translate-y-10 transition-all duration-700 ease-out"
                style={{ transitionDelay: `${(index * 100) + 200}ms` }}
              >
                <h3 className="text-xl font-bold text-slate-900 mb-6">
                  <span className="font-black">{item.year}</span> | {item.title}
                </h3>
                <div className="space-y-4 text-slate-700 text-sm font-medium leading-relaxed">
                  {item.content.map((paragraph, pIndex) => (
                    <p key={pIndex} dangerouslySetInnerHTML={{ 
                      __html: paragraph.replace(
                        /(Heal Cancer Nurse Specialist|Heal Cancer|cancer support services to employers|private support for individuals)/g, 
                        '<strong>$1</strong>'
                      ) 
                    }} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
