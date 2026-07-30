import React from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';

export default function AboutHero() {
  const t = useTranslations('AboutCompany.Hero');
  return (
    <section id="about-hero" className="bg-slate-900 min-h-[calc(100vh-80px)] flex items-center relative overflow-hidden px-4 sm:px-6 lg:px-8 py-20">
      
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/images/about_hero.jpg"
          alt="About Hero Background"
          fill
          className="object-cover opacity-30"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-slate-900/50" />
      </div>

      <div className="max-w-7xl mx-auto w-full z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          
          {/* Left Side: Content */}
          <div className="text-left">
            <h1 className="text-3xl md:text-4xl font-black text-white leading-tight tracking-tight mb-8 drop-shadow-sm">
              {t('title')}
            </h1>
            
            <div className="space-y-6 text-sm md:text-sm text-slate-200 leading-relaxed font-medium">
              <p>
                {t('p1')}
              </p>
              <p>
                {t('p2')}
              </p>
            </div>
            
            {/* Optional Buttons (placeholder based on reference) */}
            {/* <div className="flex gap-8 mt-10">
                 <button className="flex items-center font-bold text-white text-lg hover:underline decoration-2 underline-offset-4">
                    <span className="mr-2">→</span> Join Us
                 </button>
                 <button className="flex items-center font-bold text-white text-lg hover:underline decoration-2 underline-offset-4">
                    <span className="mr-2">→</span> Contact Us
                 </button>
            </div> */}
          </div>

          {/* Right Side: Blank (Image Background covers everything now, but keeping grid structure strictly for layout if needed, or we can just centre the text if the right side was empty. 
              The original code had an empty div on the right. 
              If the background is now the image, we might not need the empty column, BUT removing it shifts the text to be full width.
              Use `md:w-3/4` or `md:w-full`?
              The user said "remove the AboutHero.tsx components background color with the image ... and reduce the opacity of the image scuh that text will be visible completly and make the ui of that componet more clean and professional"
              A grid with empty right side usually implies a split layout. With a full background image, we can just use the left column or center it.
              I will keep the grid to preserve the "left aligned text" look which is professional, but I will make the text column slightly wider if needed or just keep identical to preserve layout logic.
              Actually, with a background image, usually you want the text to not cover the *entire* image if the image has a subject.
              But since we are "reducing opacity" heavily (opacity-30), the image is just texture.
              So I'll keep the grid to ensure the text line-length is readable (too long web text is hard to read).
          */}
           <div className="hidden md:block"></div> { /* Consuming space to keep text column constrained */ }

        </div>
      </div>
    </section>
  );
}
