import AboutHero from "@/components/AboutHero";
import WhatMakesUsDifferent from "@/components/WhatMakesUsDifferent";
import OurCommitment from "@/components/OurCommitment";
import JoinUs from "@/components/JoinUs";
import AboutCarousel from "@/components/AboutCarousel";
import { getTranslations } from "next-intl/server";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'AboutCompany.Metadata' });
  const isDefault = locale === 'en';
  const path = '/about-us/about-company';
  return {
    title: t('title'),
    description: t('description'),
    alternates: {
      canonical: isDefault ? path : `/${locale}${path}`,
      languages: {
        'en': path,
        'hi': `/hi${path}`,
        'or': `/or${path}`,
        'x-default': path,
      },
    },
  };
}

export default async function About() {
  return (
    <main className="min-h-screen bg-white">
      <AboutHero />
      <WhatMakesUsDifferent />
      <OurCommitment />
      <JoinUs />
      
      {/* Auto-Rotating Image Carousel */}
      <AboutCarousel />
    </main>
  );
}
