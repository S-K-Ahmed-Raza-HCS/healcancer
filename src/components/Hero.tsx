import Link from 'next/link';
import { MessageCircle, ChevronRight } from 'lucide-react';

export default function Hero() {
  return (
    <section id="hero" className="bg-brand-pink min-h-[calc(100vh-80px)] flex flex-col justify-center items-center relative overflow-hidden px-4 sm:px-6 lg:px-8 py-20">
      {/* Feedback Tab */}
      {/* <div className="fixed right-0 top-1/2 -translate-y-1/2 z-40 hidden md:flex">
        <div className="bg-[#FF5A5F] text-white font-semibold py-3 px-1 rounded-l-md shadow-md writing-vertical-rl text-sm cursor-pointer hover:bg-[#E0484D] transition-colors">
           Feedback
        </div>
      </div> */}

      {/* Content */}
      <div className="max-w-4xl mx-auto text-center z-10">
        <h1 className="text-4xl md:text-6xl font-black text-slate-900 leading-tight tracking-tight mb-10">
          Driving better outcomes at <br />
          <span className="relative inline-block px-2">
            every
            <span className="absolute bottom-1 left-0 w-full h-1.5 bg-slate-900"></span>
          </span> step of <br />
          the cancer pathway
        </h1>
        
        <div className="flex justify-center">
          <Link
            href="#"
            className="bg-slate-900 text-white px-8 py-4 rounded-md font-bold text-lg hover:bg-slate-800 transition-colors shadow-lg"
          >
            Talk to our team
          </Link>
        </div>
      </div>

      {/* Bottom Right Widget */}
      <div className="fixed bottom-8 right-8 z-40">
        <button className="bg-slate-900 text-white px-6 py-3 rounded-full font-bold flex items-center shadow-lg hover:bg-slate-800 transition-colors">
          <ChevronRight className="h-5 w-5 mr-2 rotate-180" />
          talk to us
          <ChevronRight className="h-5 w-5 ml-2" />
        </button>
      </div>
    </section>
  );
}
