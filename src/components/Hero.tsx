import Link from 'next/link';
import Image from 'next/image';
import { MessageCircle, ChevronRight } from 'lucide-react';
import TextType from './TextType';

export default function Hero() {
  return (
    <section id="hero" className="relative min-h-[calc(100vh-80px)] flex flex-col justify-center items-center overflow-hidden px-4 sm:px-6 lg:px-8 py-20">
    {/* OLD CLASS: className="bg-brand-pink min-h-[calc(100vh-80px)] flex flex-col justify-center items-center relative overflow-hidden px-4 sm:px-6 lg:px-8 py-20" */}
    
     {/* Background Image */}
      <div className="absolute inset-0 z-0">
          <Image
            src="/images/home_page_healcancer.png"
            alt="Heal Cancer Hero Background"
            fill
            className="object-cover opacity-35" // Reduced opacity
            priority
          />
          {/* Optional overlay if needed for text contrast, relying on white background behind image effectively */}
      </div>
      {/* Feedback Tab */}
      {/* <div className="fixed right-0 top-1/2 -translate-y-1/2 z-40 hidden md:flex">
        <div className="bg-[#FF5A5F] text-white font-semibold py-3 px-1 rounded-l-md shadow-md writing-vertical-rl text-sm cursor-pointer hover:bg-[#E0484D] transition-colors">
           Feedback
        </div>
      </div> */}

      {/* Content */}
      <div className="max-w-4xl mx-auto text-center z-10">
        <TextType
          as="h1"
          text={["Driving better outcomes at \nevery step of \nthe cancer pathway","Structured pathways, \nOnco Tumor Board, \nML insights, \ncost optimization "]}
          className="text-4xl md:text-6xl font-black text-slate-900 leading-tight tracking-tight mb-10"
          typingSpeed={75}
          pauseDuration={1500}
          showCursor={true}
          cursorCharacter="_"
          loop={true}
          cursorBlinkDuration={0.5}
        />
        
        <div className="flex justify-center">
          <Link
            href="/auth/cancer-access"
            className="bg-slate-900 text-white px-8 py-4 rounded-md font-bold text-lg hover:bg-slate-800 transition-colors shadow-lg"
          >
            Free Risk Analysis
          </Link>
        </div>
      </div>

      
    </section>
  );
}
