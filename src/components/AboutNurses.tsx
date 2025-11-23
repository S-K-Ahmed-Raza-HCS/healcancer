import React from 'react';
import Image from 'next/image';

const nurses = [
  {
    name: "Suzanne",
    role: "Cancer Nurse Specialist",
    image: "/images/nurse_1.webp" // Placeholder
  },
  {
    name: "Margarida",
    role: "Cancer Nurse Specialist",
    image: "/images/nurse_1.webp" // Placeholder
  },
  {
    name: "Rebecca",
    role: "Cancer Nurse Specialist",
    image: "/images/nurse_1.webp" // Placeholder
  }
];

export default function AboutNurses() {
  return (
    <section className="bg-[#9cdad6] py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl md:text-4xl font-black text-slate-900 mb-12 tracking-tight">
          About our nurses
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {nurses.map((nurse, index) => (
            <div key={index} className="flex flex-col rounded-lg overflow-hidden shadow-sm">
              {/* Image Area */}
              <div className="relative h-80 w-full bg-white">
                 <Image
                    src={nurse.image}
                    alt={nurse.name}
                    fill
                    className="object-cover object-top"
                 />
              </div>
              
              {/* Content Area */}
              <div className="bg-[#e0f7fa] p-6 flex-grow">
                <h3 className="text-xl font-black text-slate-900 mb-1">
                  {nurse.name}
                </h3>
                <p className="text-slate-700 font-medium">
                  {nurse.role}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
