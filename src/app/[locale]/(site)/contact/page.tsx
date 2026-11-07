import type { Metadata } from 'next';
import ContactHero from "@/components/ContactHero";
import ContactForm from "@/components/ContactForm";
import OtherWaysToContact from "@/components/OtherWaysToContact";
import FeedbackInfo from "@/components/FeedbackInfo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const path = '/contact';
  const isDefault = locale === 'en';
  const canonicalPath = isDefault ? path : `/${locale}${path}`;

  return {
    title: "Contact Us | Heal Cancer Support",
    description: "Get in touch with Heal Cancer Support for compassionate, 24/7 oncology navigation, second opinions, and patient care guidance.",
    alternates: {
      canonical: canonicalPath,
      languages: {
        'en': path,
        'hi': `/hi${path}`,
        'or': `/or${path}`,
        'x-default': path,
      },
    },
  };
}

export default function Contact() {
  return (
    <main className="min-h-screen bg-white">
      <ContactHero />
      <ContactForm />
      <OtherWaysToContact />
      <FeedbackInfo />
    </main>
  );
}
