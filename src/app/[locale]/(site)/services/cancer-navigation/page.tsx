import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Check, Heart, Shield, Navigation, PlayCircle } from 'lucide-react';
import { buildLocaleAlternates } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: 'Cancer Care Navigation & Guided Support | Heal Cancer Support',
    description: 'Structured cancer navigation to help patients and families clarify diagnoses, coordinate treatment steps, and access dedicated care guidance.',
    alternates: buildLocaleAlternates(locale, '/services/cancer-navigation'),
  };
}

export default function CancerNavigationPage() {
  return (
    <main className="min-h-screen bg-slate-50 font-sans selection:bg-teal-100 selection:text-teal-900">
      
      {/* Hero Section */}
      <section id="hero" className="relative pt-20 pb-32 overflow-hidden bg-gradient-to-br from-teal-50 via-white to-pink-50">
        <div className="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-teal-100/30 to-transparent pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-1/4 h-1/2 bg-gradient-to-t from-pink-100/30 to-transparent pointer-events-none" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="inline-flex items-center space-x-2 bg-white/80 backdrop-blur-sm border border-teal-100 rounded-full px-4 py-1.5 mb-8 shadow-sm animate-fade-in-up">
            <Heart className="w-4 h-4 text-pink-500 fill-pink-500" />
            <span className="text-sm font-medium text-slate-600 tracking-wide">Here for you, every step</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold text-slate-800 tracking-tight leading-tight mb-6 max-w-4xl mx-auto">
            Cancer Care, <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-600 to-teal-500">Made Clear</span>
          </h1>
          
          <p className="text-xl md:text-2xl text-slate-600 max-w-2xl mx-auto mb-10 leading-relaxed font-light">
            A guided space to understand, manage, and take informed steps with confidence.
          </p>
          
          <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
            <Link 
              href="/patient/login" 
              className="group flex items-center justify-center bg-teal-600 text-white text-lg font-semibold px-8 py-4 rounded-full shadow-lg shadow-teal-200/50 hover:bg-teal-700 hover:shadow-xl hover:shadow-teal-300/40 transition-all duration-300 transform hover:-translate-y-0.5"
            >
              Let's Begin
              <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link 
              href="#how-it-works" 
              className="group flex items-center justify-center bg-white text-slate-700 hover:text-teal-600 border border-slate-200 hover:border-teal-200 text-lg font-medium px-8 py-4 rounded-full shadow-sm hover:bg-slate-50 transition-all duration-300"
            >
              How it works
            </Link>
          </div>
        </div>
      </section>

      {/* Service Intro Section */}
      <section id="service-intro" className="py-24 bg-white relative">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-800 mb-6">About Our Cancer Service</h2>
          <div className="w-20 h-1.5 bg-gradient-to-r from-teal-400 to-pink-300 mx-auto rounded-full mb-8"></div>
          <p className="text-xl md:text-2xl text-slate-600 leading-relaxed font-light">
            This service is designed to help users navigate cancer-related information and tools in a structured, calm, and supportive way.
          </p>
        </div>
      </section>

      {/* Capabilities Section */}
      <section id="capabilities" className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-800 mb-4">What This Service Offers</h2>
            <p className="text-lg text-slate-600">Empowering you with the right tools and support.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100 hover:shadow-md hover:border-teal-100 transition-all duration-300 group">
              <div className="bg-teal-50 w-14 h-14 rounded-xl flex items-center justify-center mb-6 group-hover:bg-teal-100 transition-colors">
                <Shield className="w-8 h-8 text-teal-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-3">Clear Information</h3>
              <p className="text-slate-600 leading-relaxed">
                Simplified explanations to help you understand complex topics without the jargon.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100 hover:shadow-md hover:border-purple-100 transition-all duration-300 group">
              <div className="bg-purple-50 w-14 h-14 rounded-xl flex items-center justify-center mb-6 group-hover:bg-purple-100 transition-colors">
                <Navigation className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-3">Guided Actions</h3>
              <p className="text-slate-600 leading-relaxed">
                Step-by-step flows that help you move forward with clarity and purpose.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100 hover:shadow-md hover:border-pink-100 transition-all duration-300 group">
              <div className="bg-pink-50 w-14 h-14 rounded-xl flex items-center justify-center mb-6 group-hover:bg-pink-100 transition-colors">
                <Heart className="w-8 h-8 text-pink-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-3">Supportive Experience</h3>
              <p className="text-slate-600 leading-relaxed">
                Designed to reduce stress and confusion at every step of your journey.
              </p>
            </div>
          </div>
          
          <div className="mt-16 text-center">
            <Link 
              href="/patient/login"
              className="inline-flex items-center text-teal-700 font-bold text-lg hover:text-teal-800 transition-colors border-b-2 border-teal-200 hover:border-teal-400 pb-1"
            >
              Let's Begin
              <ArrowRight className="ml-2 w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-24 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-800 mb-4">How It Works</h2>
            <p className="text-lg text-slate-600">A simple, transparent process.</p>
          </div>

          <div className="relative">
            {/* Connecting Line (Desktop) */}
            <div className="hidden md:block absolute top-1/2 left-0 w-full h-0.5 bg-slate-100 -translate-y-1/2 z-0"></div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative z-10">
              {/* Step 1 */}
              <div className="text-center">
                <div className="bg-white relative inline-block">
                  <div className="w-20 h-20 mx-auto bg-slate-900 text-white rounded-full flex items-center justify-center text-2xl font-bold shadow-lg mb-6 ring-8 ring-white">
                    1
                  </div>
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">Start Here</h3>
                <p className="text-slate-600 px-4">Begin with basic questions or exploration to set your path.</p>
              </div>

              {/* Step 2 */}
              <div className="text-center">
                 <div className="bg-white relative inline-block">
                  <div className="w-20 h-20 mx-auto bg-slate-900 text-white rounded-full flex items-center justify-center text-2xl font-bold shadow-lg mb-6 ring-8 ring-white">
                    2
                  </div>
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">Get Guided</h3>
                <p className="text-slate-600 px-4">Receive structured guidance customised based on your specific needs.</p>
              </div>

              {/* Step 3 */}
              <div className="text-center">
                 <div className="bg-white relative inline-block">
                  <div className="w-20 h-20 mx-auto bg-slate-900 text-white rounded-full flex items-center justify-center text-2xl font-bold shadow-lg mb-6 ring-8 ring-white">
                    3
                  </div>
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">Take Action</h3>
                <p className="text-slate-600 px-4">Move to the next stage with clearer understanding and confidence.</p>
              </div>
            </div>
          </div>
          
           <div className="mt-16 text-center">
             <Link 
              href="/patient/login"
              className="bg-slate-900 text-white px-8 py-3 rounded-md font-bold text-lg hover:bg-slate-800 transition-colors shadow-md hover:shadow-lg"
            >
              Let's Begin
            </Link>
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section id="trust" className="py-20 bg-teal-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between">
          <div className="mb-10 md:mb-0 md:w-1/2">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">Designed With Care</h2>
            <div className="space-y-4">
              {[
                "User-first and empathetic design",
                "Simple, distraction-free experience",
                "Focused on clarity and usability"
              ].map((point, index) => (
                <div key={index} className="flex items-center space-x-3">
                  <div className="bg-teal-700 p-1.5 rounded-full">
                    <Check className="w-4 h-4 text-teal-300" />
                  </div>
                  <span className="text-lg text-teal-50">{point}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="md:w-5/12">
             <div className="bg-teal-800 p-8 rounded-2xl border border-teal-700/50 shadow-xl">
               <p className="text-xl italic text-teal-100 leading-relaxed mb-6">
                 "Our goal is to make a difficult journey just a little bit easier by providing clear, trustworthy, and actionable guidance."
               </p>
               <div className="flex items-center">
                 <div className="w-10 h-10 bg-teal-400 rounded-full flex items-center justify-center text-teal-900 font-bold">
                   HC
                 </div>
                 <div className="ml-3">
                   <p className="font-semibold text-white">Heal Cancer Team</p>
                   <p className="text-sm text-teal-300">Your Support Partner</p>
                 </div>
               </div>
             </div>
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section id="final-cta" className="py-24 bg-gradient-to-b from-white to-pink-50 text-center">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6">Start When You’re Ready</h2>
          <p className="text-xl text-slate-600 mb-10 leading-relaxed">
            Take the first step into a guided cancer service built to support you.
          </p>
          <Link 
            href="/patient/login"
            className="inline-block bg-brand-pink text-white px-10 py-5 rounded-full font-bold text-xl hover:bg-pink-600 transition-colors shadow-xl shadow-pink-200/50 transform hover:-translate-y-1"
          >
            Let's Begin
          </Link>
        </div>
      </section>


    </main>
  );
}
