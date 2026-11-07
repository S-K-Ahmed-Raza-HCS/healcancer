import type { Metadata } from 'next';
import ServiceHero from '@/components/ServiceHero';
import ServiceContent from '@/components/ServiceContent';
import FAQSchema, { FAQItem } from '@/components/SEO/FAQSchema';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const path = '/services';
  const isDefault = locale === 'en';
  const canonicalPath = isDefault ? path : `/${locale}${path}`;

  return {
    title: "Comprehensive Cancer Care Services | Heal Cancer Support",
    description: "Explore our expert oncology services: AI pre-diagnosis, global expert second opinions, tumor boards, and dedicated 24/7 care navigation.",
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

const servicesFaqs: FAQItem[] = [
  {
    question: "What is an AI-powered cancer pre-diagnosis?",
    answer: "It involves utilizing advanced AI models to analyze medical reports, pathology records, and clinical scans. This process extracts key medical insights, simplifies complex terminologies, and provides patients with structured questions to bring to their primary oncology consultations."
  },
  {
    question: "How does the oncology second opinion network function?",
    answer: "Our network connects patients with verified, globally recognized cancer specialists. Patients upload their diagnostic records securely, and expert oncologists evaluate the treatment strategy to offer an independent, unbiased review or suggest clinical alternatives."
  },
  {
    question: "Is my personal health data securely protected?",
    answer: "Absolutely. Data confidentiality is paramount. All uploaded medical reports, genetic findings, and doctor correspondence are fully encrypted both in transit and at rest, meeting robust international standards for healthcare information security."
  }
];

export default function ServicesPage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <FAQSchema items={servicesFaqs} />
      <ServiceHero />
      <ServiceContent />
    </main>
  );
}
