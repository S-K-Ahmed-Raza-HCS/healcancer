'use client';

import React from 'react';
import { useFrameAnimation } from '@/hooks/useFrameAnimation';

import Link from 'next/link';

interface NotFoundClientProps {
  frames: { src: string; delay: number }[];
}

export default function NotFoundClient({ frames }: NotFoundClientProps) {
  const { imgRef, isLoaded } = useFrameAnimation(frames);

  // Create a fallback frame source (first frame) for immediate display or JS-disabled scenarios
  const firstFrame = frames.length > 0 ? frames[0].src : undefined;

  return (
    <main className="w-full h-[600px] md:h-[700px] flex items-center justify-center bg-[linear-gradient(139deg,rgba(255,255,255,1)_0%,rgba(61,110,102,1)_82%,rgba(41,61,59,1)_100%)] relative overflow-hidden">
        
      {/* Animation Container */}
      <div 
        className="w-full h-full flex items-center justify-center"
        role="img" 
        aria-label="Animated illustration for page not found - 404"
      >
        {/* Placeholder / Loading State */}
        {!isLoaded && frames.length > 0 && (
           <div className="absolute inset-0 flex items-center justify-center">
             {/* Use first frame as blurry placeholder or just static */}
             {firstFrame && (
               <img 
                 src={firstFrame} 
                 alt="Loading animation..." 
                 className="w-full h-full object-contain opacity-50 blur-sm transition-opacity duration-500" 
               />
             )}
           </div>
         )}

        {/* The Animated Image */}
        {/* 
            We use a standard <img> tag referenced by our hook to update src directly. 
            This avoids React render cycles for every frame.
        */}
        {firstFrame && (
          <img
            ref={imgRef}
            src={firstFrame}
            alt="404 Animation"
            className={`w-full h-full object-contain transition-opacity duration-500 ${isLoaded ? 'opacity-100' : 'opacity-0'}`}
          />
        )}
        
        {/* Fallback for No-JS or broken hook */}
        <noscript>
            {firstFrame && <img src={firstFrame} alt="404 Page Not Found" className="w-full h-full object-contain" />}
        </noscript>
      </div>

      {/* Styled Call to Action Button */}
      <Link 
        href="/"
        className="absolute top-[60%] left-[15%] md:left-[20%] z-49 rounded-full border border-border bg-background/80 backdrop-blur-md shadow-xl px-10 py-4 text-sm font-bold tracking-widest uppercase text-foreground transition-all hover:scale-105 hover:bg-primary hover:text-primary-foreground hover:shadow-2xl hover:border-transparent"
      >
        Take me to homepage
      </Link>
    </main>
  );
}

