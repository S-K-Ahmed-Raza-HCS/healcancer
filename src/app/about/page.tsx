import Navbar from "@/components/Navbar";
import AboutHero from "@/components/AboutHero";
import Footer from "@/components/Footer";
import OurValues from "@/components/OurValues";
import WhatMakesUsDifferent from "@/components/WhatMakesUsDifferent";
import WhoWeHelp from "@/components/WhoWeHelp";
import CompanyHistory from "@/components/CompanyHistory";
import Image from "next/image";

export default function About() {
  return (
    <main className="min-h-screen bg-white">
      <Navbar />
      <AboutHero />
      <OurValues />
      <WhatMakesUsDifferent />
      <WhoWeHelp />
      {/* Full Width Image */}
                  <div className="w-full h-[600px] relative">
                    <Image 
                      src="/images/img_4.webp" 
                      alt="Healthcare Professional" 
                      fill
                      className="object-cover"
                    />
                  </div>
      <CompanyHistory />
      <Footer />
    </main>
  );
}
