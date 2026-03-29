"use client";

import { useState } from "react";
import Image from "next/image";

interface ImageGalleryProps {
  images: string[];
  productName: string;
}

export default function ImageGallery({ images, productName }: ImageGalleryProps) {
  const [activeIdx, setActiveIdx] = useState(0);

  return (
    <div className="flex flex-col-reverse md:flex-row gap-4 h-full">
      {/* Thumbnails */}
      <div className="flex flex-row md:flex-col gap-3 overflow-x-auto md:overflow-visible scrollbar-hide py-1">
        {images.map((img, idx) => (
          <button
            key={idx}
            onClick={() => setActiveIdx(idx)}
            className={`w-16 h-16 md:w-20 md:h-20 shrink-0 rounded-xl border-2 overflow-hidden bg-white p-2 transition-all duration-200 ${
              activeIdx === idx 
                ? "border-pink-500 shadow-md ring-2 ring-pink-500/20" 
                : "border-slate-200 hover:border-pink-300 opacity-60 hover:opacity-100"
            }`}
          >
            <div className="relative w-full h-full">
              <Image 
                 src={`/images/${img}.webp`} 
                 alt={`${productName} thumbnail ${idx + 1}`} 
                 fill 
                 className="object-contain" 
                 sizes="80px"
              />
            </div>
          </button>
        ))}
      </div>

      {/* Main Image */}
      <div className="relative flex-1 bg-white border border-slate-200 rounded-2xl p-6 min-h-[350px] md:min-h-[450px] flex items-center justify-center group overflow-hidden shadow-sm">
        <div className="relative w-full h-full min-h-[300px] md:min-h-[400px]">
          <Image 
             src={`/images/${images[activeIdx]}.webp`} 
             alt={productName} 
             fill 
             priority
             className="object-contain transition-transform duration-500 group-hover:scale-[1.15]" 
             sizes="(max-width: 768px) 100vw, 33vw"
          />
        </div>
      </div>
    </div>
  );
}
