import Hero from "@/components/Hero";
import Stats from "@/components/Stats";
import Services from "@/components/Services";
import Journey from "@/components/Journey";
import Team from "@/components/Team";
import Features from "@/components/Features";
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
      <Stats />
      <Services />
      <Journey />
      <Team />
      {/* <Advisors />
      <Testimonials />
      <FeatureSplit />
      <Timeline /> */}
      {/* <Partners /> */}
      {/* <AudienceGrid /> */}
      <Features />
    </main>
  );
}
