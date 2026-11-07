import type { Metadata } from "next";
import Hero from "@/components/Hero";
import Stats from "@/components/Stats";
import Services from "@/components/Services";
import Journey from "@/components/Journey";
import Team from "@/components/Team";
import Features from "@/components/Features";
import FaqSection from "@/components/FAQ";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const isDefaultLocale = locale === 'en';
  const canonicalPath = isDefaultLocale ? '/' : `/${locale}`;

  return {
    alternates: {
      canonical: canonicalPath,
      languages: {
        'en': '/',
        'hi': '/hi',
        'or': '/or',
        'x-default': '/',
      },
    },
  };
}

const SectionDivider = () => (
  <div className="w-full px-8 md:px-16 lg:px-24 max-w-[1400px] mx-auto">
    <hr className="border-t border-gray-200" />
  </div>
);

export default function Home() {
  return (
    <main className="min-h-screen bg-white">
      <Hero />
      <SectionDivider />
      <Stats />
      <SectionDivider />
      <Services />
      <SectionDivider />
      <Journey />
      <SectionDivider />
      <Team />
      <SectionDivider />
      <Features />
      <SectionDivider />
      <FaqSection />
    </main>
  );
}
