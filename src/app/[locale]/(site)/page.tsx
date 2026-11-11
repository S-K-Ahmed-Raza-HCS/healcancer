import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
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

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <main className="min-h-screen bg-white">
      <Hero locale={locale} />
      <SectionDivider />
      <Stats locale={locale} />
      <SectionDivider />
      <Services locale={locale} />
      <SectionDivider />
      <Journey locale={locale} />
      <SectionDivider />
      <Team locale={locale} />
      <SectionDivider />
      <Features locale={locale} />
      <SectionDivider />
      <FaqSection />
    </main>
  );
}
