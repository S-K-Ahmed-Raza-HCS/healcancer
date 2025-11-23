import React from 'react';
import Link from 'next/link';

const items = [
  {
    title: "Patients",
    description: "Private support plans for individuals",
    buttonText: "Learn more",
    link: "#"
  },
  {
    title: "Employers",
    description: "Cancer benefits and employer support",
    buttonText: "Read more",
    link: "#"
  },
  {
    title: "Insurers",
    description: "Value-add solutions for policyholders",
    buttonText: "Learn more",
    link: "#"
  },
  {
    title: "Intermediaries",
    description: "Smarter benefits for your clients",
    buttonText: "Read more",
    link: "#"
  },
  {
    title: "Healthcare",
    description: "Wrap around care for providers",
    buttonText: "Learn more",
    link: "#"
  }
];

export default function WhoWeHelp() {
  return (
    <section className="bg-[#dbe88d] py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-3xl md:text-5xl font-black text-slate-900 text-center mb-12 tracking-tight">
          Who we help
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {items.map((item, index) => (
            <div key={index} className="bg-[#f2f9d3] rounded-md p-6 flex flex-col items-center text-center shadow-sm h-full justify-between min-h-[250px]">
              <div>
                <h3 className="text-xl font-black text-slate-900 mb-4">
                  {item.title}
                </h3>
                <p className="text-slate-700 text-sm font-medium leading-relaxed mb-6">
                  {item.description}
                </p>
              </div>
              
              <Link 
                href={item.link}
                className="inline-block bg-slate-900 text-white font-bold py-2 px-6 rounded-md transition-colors duration-300 hover:bg-white hover:text-slate-900 border-2 border-slate-900"
              >
                {item.buttonText}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
