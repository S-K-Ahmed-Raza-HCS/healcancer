import AboutHero from "@/components/AboutHero";
import OurValues from "@/components/OurValues";
import WhatMakesUsDifferent from "@/components/WhatMakesUsDifferent";
import OurCommitment from "@/components/OurCommitment";
import JoinUs from "@/components/JoinUs";
import WhoWeHelp from "@/components/WhoWeHelp";
// import CompanyHistory from "@/components/CompanyHistory";
import Image from "next/image";

export default function About() {
  return (
    <main className="min-h-screen bg-white">
      <AboutHero />
      {/* <OurValues /> */}
      <WhatMakesUsDifferent />
      <OurCommitment />
      <JoinUs />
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
      {/* <CompanyHistory /> */}
    </main>
  );
}
