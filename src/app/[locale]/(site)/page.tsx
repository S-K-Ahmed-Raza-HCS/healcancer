import Hero from "@/components/Hero";
import Services from "@/components/Services";
import Testimonials from "@/components/Testimonials";
import FeatureSplit from "@/components/FeatureSplit";
import Timeline from "@/components/Timeline";
import Partners from "@/components/Partners";
import AudienceGrid from "@/components/AudienceGrid";
import Advisors from "@/components/Advisors";

export default function Home() {
  return (
    <main className="min-h-screen bg-white">
      <Hero />
      <Services />
      <Advisors />
      <Testimonials />
      <FeatureSplit />
      <Timeline />
      {/* <Partners /> */}
      <AudienceGrid />
    </main>
  );
}
