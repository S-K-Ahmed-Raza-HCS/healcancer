import type { Metadata } from 'next';
import PillNav from '@/components/ui/PillNav';
import { NOINDEX_ROBOTS } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Sakhi AI Assistant | Heal Cancer Support',
  robots: NOINDEX_ROBOTS,
};

export default function SakhiCarePage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 pt-24 text-center relative overflow-hidden">
      <div className="absolute top-4 w-full flex justify-center z-[1000]">
        <PillNav
          logo="/images/Heal_Cancer_Support_logo-removebg-preview.png"
          logoAlt="Heal Cancer Support Logo"
          items={[
            { label: 'Home', href: '/' },
            { label: 'Sakhi Care', href: '/sakhi-care' },
            { label: 'Services', href: '/#services' },
          ]}
          activeHref="/sakhi-care"
          className="custom-nav"
          ease="power2.easeOut"
          baseColor="#ec4899" // pink-500
          pillColor="#ffffff"
          hoveredPillTextColor="#ffffff"
          pillTextColor="#1e293b" // slate-800
          initialLoadAnimation={true}
        />
      </div>

      <h1 className="text-4xl md:text-5xl font-bold text-pink-600 mb-4 mt-8">Sakhi AI Assistant</h1>
      <p className="text-lg text-slate-600 mb-8 max-w-xl">
        Your 24×7 AI health assistant, right inside your pocket. Powered by Gemini, Sakhi AI Assistant provides instant, reliable answers to your health questions.
      </p>
      
      {/* Skeleton Container */}
      <div className="w-full max-w-3xl bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden flex flex-col h-[600px] relative z-10">
        {/* Header Skeleton */}
        <div className="bg-pink-50 border-b border-pink-100 p-4 flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-pink-200 animate-pulse"></div>
          <div className="space-y-2">
            <div className="h-4 w-32 bg-pink-200 rounded animate-pulse"></div>
            <div className="h-3 w-24 bg-pink-200 rounded animate-pulse"></div>
          </div>
        </div>
        
        {/* Body Skeleton */}
        <div className="flex-1 p-6 space-y-6 bg-slate-50/50">
          <div className="flex gap-4 items-end">
            <div className="w-8 h-8 rounded-full bg-slate-200 animate-pulse"></div>
            <div className="h-16 w-3/4 bg-white border border-slate-100 rounded-2xl rounded-bl-none shadow-sm animate-pulse"></div>
          </div>
          
          <div className="flex gap-4 items-end flex-row-reverse">
            <div className="h-12 w-2/3 bg-pink-100 rounded-2xl rounded-br-none shadow-sm animate-pulse"></div>
          </div>
          
          <div className="flex gap-4 items-end">
            <div className="w-8 h-8 rounded-full bg-slate-200 animate-pulse"></div>
            <div className="h-24 w-3/4 bg-white border border-slate-100 rounded-2xl rounded-bl-none shadow-sm animate-pulse"></div>
          </div>
        </div>
        
        {/* Input Skeleton */}
        <div className="p-4 bg-white border-t border-slate-100">
          <div className="h-12 w-full bg-slate-100 rounded-full animate-pulse"></div>
        </div>
      </div>
    </div>
  );
}
