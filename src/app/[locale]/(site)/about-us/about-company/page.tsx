"use client";

import { useState, useEffect } from "react";
import AboutHero from "@/components/AboutHero";
import WhatMakesUsDifferent from "@/components/WhatMakesUsDifferent";
import OurCommitment from "@/components/OurCommitment";
import JoinUs from "@/components/JoinUs";
import Image from "next/image";

const carouselImages = [
  "/images/about-us-1.jpeg",
  "/images/about-us-2.jpeg",
  "/images/about-us-3.jpeg"
];

export default function About() {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % carouselImages.length);
    }, 4000); // Rotate slide every 4 seconds
    return () => clearInterval(timer);
  }, []);

  return (
    <main className="min-h-screen bg-white">
      <AboutHero />
      <WhatMakesUsDifferent />
      <OurCommitment />
      <JoinUs />
      
      {/* Auto-Rotating Image Carousel */}
      <div className="w-full h-[350px] sm:h-[450px] md:h-[600px] relative overflow-hidden bg-slate-950">
        {carouselImages.map((src, index) => (
          <div
            key={src}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              index === currentIndex ? "opacity-100 z-10" : "opacity-0 z-0"
            }`}
          >
            <Image 
              src={src} 
              alt={`About Us Carousel Slide ${index + 1}`} 
              fill
              priority={index === 0}
              className="object-contain"
            />
          </div>
        ))}

        {/* Carousel Slide Indicators */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex space-x-2.5 z-20">
          {carouselImages.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                index === currentIndex 
                  ? "bg-white scale-125 shadow-lg shadow-black/20" 
                  : "bg-white/50 hover:bg-white/80"
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      </div>
    </main>
  );
}
