import React from 'react';
import Link from 'next/link';
import { User, Briefcase, Shield, Users, Stethoscope, ArrowRight } from 'lucide-react';

const items = [
  {
    title: "Patients",
    description: "Private support plans for individuals",
    buttonText: "Learn more",
    link: "#",
    icon: User
  },
  {
    title: "Employers",
    description: "Cancer benefits and employer support",
    buttonText: "Read more",
    link: "#",
    icon: Briefcase
  },
  {
    title: "Insurers",
    description: "Value-add solutions for policyholders",
    buttonText: "Learn more",
    link: "#",
    icon: Shield
  },
  {
    title: "Intermediaries",
    description: "Smarter benefits for your clients",
    buttonText: "Read more",
    link: "#",
    icon: Users
  },
  {
    title: "Healthcare",
    description: "Wrap around care for providers",
    buttonText: "Learn more",
    link: "#",
    icon: Stethoscope
  }
];

export default function WhoWeHelp() {
  return (
    <section id="who-we-help" className="bg-[#dbe88d] py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-3xl md:text-5xl font-black text-slate-900 text-center mb-12 tracking-tight">
          Who we help
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item, index) => (
            <div key={index} className="bg-[#f2f9d3] rounded-xl p-6 flex items-start gap-4 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex-shrink-0 bg-slate-900 text-[#dbe88d] p-3 rounded-lg">
                <item.icon className="w-6 h-6" strokeWidth={2} />
              </div>
              
              <div className="flex-1">
                <h3 className="text-xl font-black text-slate-900 mb-2">
                  {item.title}
                </h3>
                <p className="text-slate-800 text-sm font-medium leading-relaxed mb-4">
                  {item.description}
                </p>
                
                <Link 
                  href={item.link}
                  className="inline-flex items-center text-slate-900 font-bold text-sm hover:underline decoration-2 underline-offset-4"
                >
                  {item.buttonText} <ArrowRight className="w-4 h-4 ml-1" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
