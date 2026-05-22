import React from 'react';
import { UserRound, Building2 } from 'lucide-react';
import Link from 'next/link';

export default function OtherWaysToContact() {
  return (
    <section id="other-ways" className="bg-[#9cdad6] py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 text-center mb-16 tracking-tight">
          Other ways to get in touch
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 md:gap-8">
          {/* Cancer Support Team */}
          <div className="flex flex-col items-center text-center">
            <div className="mb-6 text-slate-900">
              <UserRound className="w-10 h-10 md:w-12 md:h-12" strokeWidth={2} />
            </div>
            <h3 className="text-xl md:text-2xl font-extrabold text-slate-900 mb-4">
              Cancer Support Team
            </h3>
            <p className="text-slate-800 text-sm md:text-base font-medium mb-8 max-w-sm">
              If you are an existing patient, speak to your support team, or register as a new patient or carer.
            </p>
            <div className="flex flex-col w-full max-w-sm space-y-3">
              <a href="tel:8826993748" className="bg-[#333333] text-white font-bold py-3 md:py-4 px-6 rounded-md hover:bg-slate-900 transition-colors shadow-sm text-sm md:text-base w-full">
                Call 8826993748
              </a>
              <a href="mailto:founder@healcancersupport.com" className="bg-[#333333] text-white font-bold py-3 md:py-4 px-6 rounded-md hover:bg-slate-900 transition-colors shadow-sm text-sm md:text-base w-full">
                Email founder@healcancersupport.com
              </a>
              <Link href="/patient/login" className="bg-[#333333] text-white font-bold py-3 md:py-4 px-6 rounded-md hover:bg-slate-900 transition-colors shadow-sm text-sm md:text-base w-full">
                Login to our Patient Portal
              </Link>
            </div>
          </div>

          {/* Business Services */}
          <div className="flex flex-col items-center text-center">
            <div className="mb-6 text-slate-900">
              <Building2 className="w-10 h-10 md:w-12 md:h-12" strokeWidth={2} />
            </div>
            <h3 className="text-xl md:text-2xl font-extrabold text-slate-900 mb-4">
              Business Services
            </h3>
            <p className="text-slate-800 text-sm md:text-base font-medium mb-8 max-w-sm">
              Learn more about how we can help your business to support those affected by cancer.
            </p>
            <div className="flex flex-col w-full max-w-sm space-y-3">
              <a href="tel:9911942395" className="bg-[#333333] text-white font-bold py-3 md:py-4 px-6 rounded-md hover:bg-slate-900 transition-colors shadow-sm text-sm md:text-base w-full">
                Call 99119 42395
              </a>
              <a href="mailto:cofounder@healcancersupport.com" className="bg-[#333333] text-white font-bold py-3 md:py-4 px-6 rounded-md hover:bg-slate-900 transition-colors shadow-sm text-sm md:text-base w-full">
                Email cofounder@healcancersupport.com
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
