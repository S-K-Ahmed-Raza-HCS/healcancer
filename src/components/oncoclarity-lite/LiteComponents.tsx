"use client";
import Image from 'next/image';
import Link from 'next/link';
import { CheckCircle, FileText, IndianRupee, MessageCircle, ArrowRight } from 'lucide-react';
import { Timeline } from '@/components/ui/timeline';

// --- Hero Component ---
export function LiteHero({ 
  title, 
  subtitle, 
  primaryCTA, 
  secondaryCTA, 
  image 
}: { 
  title: string; 
  subtitle: string; 
  primaryCTA: { label: string; action: string }; 
  secondaryCTA: { label: string; scroll_to: string }; 
  image: string;
}) {
  return (
    <section id="healthcare-hero" className="bg-brand-cream min-h-[85vh] flex items-center justify-center pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-2 gap-12 items-center">
        <div className="text-left z-10">
          <h1 className="text-5xl md:text-6xl font-bold text-slate-900 leading-tight mb-8">
            {title}
          </h1>
          <p className="text-xl text-slate-700 font-medium mb-10 leading-relaxed">
            {subtitle}
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <a
              href={primaryCTA.action}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-brand-pink text-slate-900 px-8 py-4 rounded-full font-bold text-lg hover:bg-opacity-90 transition-all shadow-lg flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-5 h-5" />
              {primaryCTA.label}
            </a>
            <button
              onClick={() => document.getElementById(secondaryCTA.scroll_to)?.scrollIntoView({ behavior: 'smooth' })}
              className="bg-white border-2 border-slate-200 text-slate-900 px-8 py-4 rounded-full font-bold text-lg hover:bg-slate-50 transition-all flex items-center justify-center"
            >
              {secondaryCTA.label}
            </button>
          </div>
        </div>
        <div className="relative h-[400px] md:h-[600px] rounded-3xl overflow-hidden shadow-2xl border-8 border-white">
          <Image
            src={image}
            alt="Oncology Patient"
            fill
            className="object-cover"
            priority
          />
        </div>
      </div>
    </section>
  );
}

// --- Feature Split Component (for Story, Expert, Pricing) ---
export function LiteFeatureSplit({ 
  id,
  title, 
  content, 
  image, 
  reverse = false,
  highlight,
  badge
}: { 
  id?: string;
  title: string; 
  content: string[]; 
  image: string; 
  reverse?: boolean;
  highlight?: string;
  badge?: string;
}) {
  return (
    <section id={id} className="py-20 md:py-32 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className={`flex flex-col ${reverse ? 'md:flex-row-reverse' : 'md:flex-row'} items-center gap-16 lg:gap-24`}>
          {/* Image Side */}
          <div className="w-full md:w-1/2 relative h-[450px] lg:h-[550px] rounded-3xl overflow-hidden shadow-xl">
            <Image
              src={image}
              alt={title}
              fill
              className="object-cover"
            />
          </div>

          {/* Content Side */}
          <div className="w-full md:w-1/2">
            {badge && (
              <div className="inline-block bg-brand-lime/30 text-slate-800 px-4 py-1.5 rounded-full text-sm font-bold mb-6">
                {badge}
              </div>
            )}
            <h2 className="text-3xl md:text-4xl font-semibold text-slate-900 mb-8 leading-tight">
              {title}
            </h2>
            <div className="space-y-6">
              {content.map((text, index) => (
                <p key={index} className="text-lg text-slate-700 leading-relaxed flex items-start gap-3">
                   {highlight && text.includes(highlight) ? (
                     <span className="font-bold text-brand-pink text-2xl">{text}</span>
                   ) : (
                     <>
                      <span className="w-1.5 h-1.5 rounded-full bg-brand-purple mt-3 flex-shrink-0" />
                      {text}
                     </>
                   )}
                </p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// --- Services / Features Grid Component ---
export function LiteFeaturesGrid({ 
  title, 
  items 
}: { 
  title: string; 
  items: { title: string; description: string; icon: string }[] 
}) {
  const iconMap: Record<string, any> = {
    FileText,
    CheckCircle,
    IndianRupee,
    MessageCircle
  };

  return (
    <section className="py-24 bg-brand-cream">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-semibold text-slate-900 mb-4">{title}</h2>
          <div className="w-24 h-1 bg-brand-purple mx-auto rounded-full" />
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {items.map((item, index) => {
            const Icon = iconMap[item.icon] || CheckCircle;
            return (
              <div key={index} className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-md transition-shadow border border-slate-100">
                <div className="w-14 h-14 bg-brand-purple/10 rounded-xl flex items-center justify-center mb-6 text-brand-purple">
                  <Icon className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-4">{item.title}</h3>
                <p className="text-slate-600 leading-relaxed">{item.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// --- Audience Grid / Value Section ---
export function LiteValueSection({ 
  title, 
  content 
}: { 
  title: string; 
  content: string[] 
}) {
  return (
    <section className="py-24 bg-brand-purple/5">
      <div className="max-w-4xl mx-auto px-4 text-center">
        <h2 className="text-3xl md:text-4xl font-semibold text-slate-900 mb-10 leading-tight">
          {title}
        </h2>
        <div className="grid sm:grid-cols-2 gap-6 text-left">
          {content.map((text, index) => (
            <div key={index} className="bg-white p-6 rounded-xl border-l-4 border-brand-pink shadow-sm">
              <p className="text-lg text-slate-800 font-medium">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// --- Healthcare CTA Component ---
export function LiteCTA({ 
  title, 
  content, 
  cta, 
  secondary_info,
  isFinal = false 
}: { 
  title: string; 
  content?: string[]; 
  cta?: { label: string; action: string }; 
  secondary_info?: string;
  isFinal?: boolean;
}) {
  return (
    <section className={`py-24 ${isFinal ? 'bg-slate-900 text-white' : 'bg-brand-pink/10'}`}>
      <div className="max-w-4xl mx-auto px-4 text-center">
        <h2 className="text-3xl md:text-5xl font-bold mb-8 leading-tight">
          {title}
        </h2>
        {content && (
          <div className="space-y-4 mb-12">
            {content.map((text, index) => (
              <p key={index} className={`text-xl ${isFinal ? 'text-slate-300' : 'text-slate-700'}`}>
                {text}
              </p>
            ))}
          </div>
        )}
        {cta && (
          <div className="flex flex-col items-center gap-6">
            <a
              href={cta.action}
              target="_blank"
              rel="noopener noreferrer"
              className={`${isFinal ? 'bg-brand-pink text-slate-900' : 'bg-slate-900 text-white'} px-10 py-5 rounded-full font-black text-xl hover:scale-105 transition-transform shadow-2xl flex items-center gap-3`}
            >
              <MessageCircle className="w-6 h-6" />
              {cta.label}
            </a>
            {secondary_info && (
              <p className={`text-sm ${isFinal ? 'text-slate-400' : 'text-slate-500'} font-medium`}>
                {secondary_info}
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

export function LiteDisclaimer({ content }: { content: string }) {
  return (
    <section className="py-12 bg-slate-50 border-t border-slate-100">
      <div className="max-w-4xl mx-auto px-4">
        <p className="text-sm text-slate-400 text-center italic leading-relaxed">
          {content}
        </p>
      </div>
    </section>
  );
}
