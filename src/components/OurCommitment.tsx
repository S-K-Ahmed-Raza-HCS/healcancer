import React from 'react';
import { Handshake } from 'lucide-react';

const content = [
  {
    title: "Our commitment",
    icon: Handshake,
    description: "We partner with oncologists, hospitals, and patient groups to keep care evidence-based and culturally sensitive. Every step of our platform is built to respect patient privacy, provide clear information in plain language, and offer care options that fit both medical needs and family realities."
  }
];

export default function OurCommitment() {
  return (
    <section id="our-commitment" className="bg-[#bae6fd] py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 gap-8 max-w-5xl mx-auto">
          {content.map((item, index) => (
            <div key={index} className="bg-white rounded-2xl p-8 md:p-12 flex flex-col md:flex-row items-start gap-8 md:gap-32 shadow-lg h-full transition-transform hover:scale-[1.01] duration-300">
              <div className="flex-shrink-0 flex flex-col items-start md:w-1/3">
                <div className="w-24 h-24 rounded-full border-4 border-blue-200 bg-blue-50 flex items-center justify-center shadow-inner mb-6">
                  <item.icon className="w-10 h-10 text-slate-900" strokeWidth={1.5} />
                </div>
                <h3 className="text-2xl md:text-3xl font-black text-slate-900 leading-tight">
                  {item.title}
                </h3>
              </div>

              <div className="flex-1 text-left">
                <div className="text-slate-700 space-y-6 text-lg leading-relaxed">
                  {item.description.split('\n').filter(line => line.trim() !== '').map((paragraph, i) => (
                    <p key={i}>
                      {paragraph.trim()}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
