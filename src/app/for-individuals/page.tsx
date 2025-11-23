import Navbar from "@/components/Navbar";
import IndividualsHero from "@/components/IndividualsHero";
import Footer from "@/components/Footer";
import Image from "next/image";
import DedicatedSupport from "@/components/DedicatedSupport";
import AboutNurses from "@/components/AboutNurses";
import Testimonials from "@/components/Testimonials";
import HowWeCanHelp from "@/components/HowWeCanHelp";

export default function ForIndividuals() {
  return (
    <main className="min-h-screen bg-white">
      <Navbar />
      <IndividualsHero />

      {/* Full Width Image */}
            <div className="w-full h-[500px] relative">
              <Image 
                src="/images/img_3.webp" 
                alt="Healthcare Professional" 
                fill
                className="object-cover"
              />
            </div>
      <DedicatedSupport />
      <AboutNurses />
      <Testimonials />
      <HowWeCanHelp />
      <Footer />
    </main>
  );
}
