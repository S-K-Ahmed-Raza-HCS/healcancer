import Navbar from "@/components/Navbar";
import HealthcareHero from "@/components/HealthcareHero";
import WhyPartner from "@/components/WhyPartner";
import Footer from "@/components/Footer";
import Services from "@/components/Services";
import CaseStudy from "@/components/CaseStudy";
import Testimonials from "@/components/Testimonials";
import HealthcareCTA from "@/components/HealthcareCTA";
import Image from "next/image";

export default function HealthcareProviders() {
  return (
    <main className="min-h-screen bg-white">
      <Navbar />
      <HealthcareHero />
      <WhyPartner />
      <Services />
      
      {/* Full Width Image */}
      <div className="w-full h-[400px] relative">
        <Image 
          src="/images/img_1.png" 
          alt="Healthcare Professional" 
          fill
          className="object-cover"
        />
      </div>

      <CaseStudy />
      <Testimonials />
      <HealthcareCTA />
      <Footer />
    </main>
  );
}
