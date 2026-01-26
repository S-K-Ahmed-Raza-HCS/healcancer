import React from 'react';
import { UserRound, Building2 } from 'lucide-react';

export default function OtherWaysToContact() {
  return (
    <section id="other-ways" className="bg-[#9cdad6] py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-3xl md:text-4xl font-black text-slate-900 text-center mb-16 tracking-tight">
          Other ways to get in touch
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 max-w-5xl mx-auto">
          {/* Cancer Support Team */}
          <div className="flex flex-col items-center text-center">
            <div className="mb-6">
              <UserRound className="w-16 h-16 text-slate-900" strokeWidth={1.5} />
            </div>
            <h3 className="text-xl font-black text-slate-900 mb-4">
              Cancer Support Team
            </h3>
            <p className="text-slate-800 font-medium mb-8 max-w-sm">
              If you are an existing patient, speak to your support team, or register as a new patient or carer.
            </p>
            <div className="flex flex-col gap-3 w-full max-w-xs">
              <button className="bg-[#333333] text-white font-bold py-3 px-6 rounded hover:bg-black transition-colors">
                Call 0207 965 0288
              </button>
              <button className="bg-[#333333] text-white font-bold py-3 px-6 rounded hover:bg-black transition-colors">
                Email support@healcancer.com
              </button>
              <button className="bg-[#333333] text-white font-bold py-3 px-6 rounded hover:bg-black transition-colors">
                Login to our Patient Portal
              </button>
            </div>
          </div>

          {/* Business Services */}
          <div className="flex flex-col items-center text-center">
            <div className="mb-6">
              <Building2 className="w-16 h-16 text-slate-900" strokeWidth={1.5} />
            </div>
            <h3 className="text-xl font-black text-slate-900 mb-4">
              Business Services
            </h3>
            <p className="text-slate-800 font-medium mb-8 max-w-sm">
              Learn more about how we can help your business to support those affected by cancer.
            </p>
            <div className="flex flex-col gap-3 w-full max-w-xs">
              <button className="bg-[#333333] text-white font-bold py-3 px-6 rounded hover:bg-black transition-colors">
                Call 0207 965 0299
              </button>
              <button className="bg-[#333333] text-white font-bold py-3 px-6 rounded hover:bg-black transition-colors">
                Email enquiries@healcancer.com
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
