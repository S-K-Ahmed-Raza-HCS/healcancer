"use client";

import React, { useState } from 'react';
import { Plus, Minus } from 'lucide-react';

const items = [
  {
    id: 1,
    title: "1. Speaking to a GP/clinician",
    content: "We advocate for you, guiding you through what to say, and chase appointments and referrals on your behalf - aiming to make accessing care faster and easier."
  },
  {
    id: 2,
    title: "2. Diagnosis",
    content: "We help you understand your diagnosis, explaining medical terms and test results in plain English, so you can make informed decisions about your next steps."
  },
  {
    id: 3,
    title: "3. Deciding treatment",
    content: "We provide evidence-based information on treatment options, helping you weigh the pros and cons to choose the path that's right for you."
  },
  {
    id: 4,
    title: "4. Having treatment",
    content: "We offer practical and emotional support throughout your treatment, helping you manage side effects and coordinate your care."
  },
  {
    id: 5,
    title: "5. Follow up care after treatment",
    content: "We support you as you transition to follow-up care, helping you understand your survivorship plan and manage any long-term effects."
  },
  {
    id: 6,
    title: "6. Life beyond cancer",
    content: "We help you adjust to life after cancer, providing support for returning to work, managing relationships, and maintaining your wellbeing."
  }
];

export default function HowWeCanHelp() {
  const [openId, setOpenId] = useState<number | null>(null);

  const toggleItem = (id: number) => {
    setOpenId(openId === id ? null : id);
  };

  return (
    <section className="bg-[#9cdad6] py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-5xl font-black text-slate-900 mb-4 tracking-tight">
            How we can help
          </h2>
          <p className="text-lg text-slate-700 font-medium">
            Your dedicated team will support you through every step
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
          {items.map((item) => (
            <div key={item.id} className="h-fit">
              <div 
                className="bg-white rounded-md overflow-hidden cursor-pointer transition-all duration-300 shadow-sm hover:shadow-md"
                onClick={() => toggleItem(item.id)}
              >
                <div className="p-5 flex justify-between items-center">
                  <h3 className="text-lg font-bold text-slate-900">
                    {item.title}
                  </h3>
                  <div className="text-slate-900">
                    {openId === item.id ? <Minus size={20} strokeWidth={3} /> : <Plus size={20} strokeWidth={3} />}
                  </div>
                </div>
                
                <div 
                  className={`transition-all duration-300 ease-in-out overflow-hidden ${
                    openId === item.id ? 'max-h-48 opacity-100' : 'max-h-0 opacity-0'
                  }`}
                >
                  <div className="px-5 pb-5 text-slate-700 font-medium leading-relaxed text-sm">
                    {item.content}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
