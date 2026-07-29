import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FeedbackButton from "@/components/FeedbackButton";
import { ChevronRight } from "lucide-react";
import { SessionProvider } from "next-auth/react";
import { auth } from "@/auth";
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale, getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing, Link } from '@/i18n/routing';
import { Metadata } from 'next';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Metadata' });

  return {
    title: t('title'),
    description: t('description'),
    openGraph: {
      title: t('title'),
      description: t('description'),
    },
    twitter: {
      title: t('title'),
      description: t('description'),
    }
  };
}

export default async function SiteLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  
  // Ensure that the incoming `locale` is valid
  if (!routing.locales.includes(locale as any)) {
    notFound();
  }

  // Enable static rendering
  setRequestLocale(locale);

  const messages = await getMessages();
  const session = await auth();
  const t = await getTranslations('Common');

  return (
    <NextIntlClientProvider messages={messages}>
      <SessionProvider session={session}>
        <Navbar />
        {children}
        {/* Bottom Right Widget - Request a Call (Positioned above Chatbot) */}
        <div className="fixed bottom-[104px] right-6 z-40 hidden md:block">
          <Link href="/contact" className="bg-teal-600 text-white px-6 py-3.5 rounded-full font-bold flex items-center shadow-[0_8px_30px_rgba(13,148,136,0.3)] hover:bg-teal-700 hover:-translate-y-1 hover:shadow-[0_8px_30px_rgba(13,148,136,0.5)] transition-all duration-300 group">
            {t('requestCallback')}
            <ChevronRight className="h-5 w-5 ml-2 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
        <Footer />
        <FeedbackButton />
      </SessionProvider>
    </NextIntlClientProvider>
  );
}
