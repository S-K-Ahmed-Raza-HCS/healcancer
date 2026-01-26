import React from 'react';
import { HeartHandshake } from 'lucide-react';

const content = [
  {
    title: "Join us",
    icon: HeartHandshake,
    description: "If you or a loved one needs guidance, or if your clinic wants to partner, Heal Cancer Support is here. Together, we can make cancer care simple, smart, and accessible for every Indian household."
  }
];

export default function JoinUs() {
  return (
    <section id="join-us" className="bg-[#e9d5ff] py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 gap-8 max-w-5xl mx-auto">
          {content.map((item, index) => (
            <div key={index} className="bg-white rounded-2xl p-8 md:p-12 flex flex-col md:flex-row items-start gap-8 md:gap-32 shadow-lg h-full transition-transform hover:scale-[1.01] duration-300">
              <div className="flex-shrink-0 flex flex-col items-start md:w-1/3">
                <div className="w-24 h-24 rounded-full border-4 border-purple-200 bg-purple-50 flex items-center justify-center shadow-inner mb-6">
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
