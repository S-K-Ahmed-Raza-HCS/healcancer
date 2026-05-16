import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FeedbackButton from "@/components/FeedbackButton";
import { ChevronRight } from "lucide-react";
import { SessionProvider } from "next-auth/react";
import { auth } from "@/auth";
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale, getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';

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
        {/* Bottom Left Widget */}
        <div className="fixed bottom-8 right-8 z-40">
          <button className="bg-slate-900 text-white px-6 py-3 rounded-full font-bold flex items-center shadow-lg hover:bg-slate-800 transition-colors">
            <ChevronRight className="h-5 w-5 mr-2 rotate-180" />
            {t('requestCallback')}
            <ChevronRight className="h-5 w-5 ml-2" />
          </button>
        </div>
        <Footer />
        <FeedbackButton />
      </SessionProvider>
    </NextIntlClientProvider>
  );
}
