"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface ScrollableSectionProps {
  children: React.ReactNode;
  wrapperClassName?: string;
  innerClassName?: string;
  hideArrowsOnMedium?: boolean;
}

export default function ScrollableSection({
  children,
  wrapperClassName = "",
  innerClassName = "",
  hideArrowsOnMedium = false
}: ScrollableSectionProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = scrollRef.current.clientWidth * 0.8;
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  return (
    <div className={`relative group ${wrapperClassName}`}>
      <button
        onClick={() => scroll('left')}
        className={`flex items-center justify-center w-10 md:w-12 h-10 md:h-12 bg-white rounded-full shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-slate-100 text-slate-700 hover:scale-110 hover:text-pink-600 hover:border-pink-200 hover:shadow-pink-200/50 transition-all duration-300 absolute -left-2 md:-left-6 top-1/2 -translate-y-1/2 z-30 opacity-0 md:group-hover:opacity-100 focus:opacity-100 disabled:opacity-0 ${hideArrowsOnMedium ? 'md:hidden' : ''}`}
        aria-label="Scroll left"
      >
        <ChevronLeft className="w-5 h-5 md:w-6 md:h-6" />
      </button>

      <button
        onClick={() => scroll('right')}
        className={`flex items-center justify-center w-10 md:w-12 h-10 md:h-12 bg-white rounded-full shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-slate-100 text-slate-700 hover:scale-110 hover:text-pink-600 hover:border-pink-200 hover:shadow-pink-200/50 transition-all duration-300 absolute -right-2 md:-right-6 top-1/2 -translate-y-1/2 z-30 opacity-0 md:group-hover:opacity-100 focus:opacity-100 disabled:opacity-0 ${hideArrowsOnMedium ? 'md:hidden' : ''}`}
        aria-label="Scroll right"
      >
        <ChevronRight className="w-5 h-5 md:w-6 md:h-6" />
      </button>

      <div
        ref={scrollRef}
        className={`flex overflow-x-auto snap-x scrollbar-hide [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] ${innerClassName}`}
      >
        {children}
      </div>
    </div>
  );
}
