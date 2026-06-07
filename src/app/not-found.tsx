import { Metadata } from 'next';
import { getAnimationFrames } from '@/lib/frame-utils';
import NotFoundClient from '@/components/NotFoundClient';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { NextIntlClientProvider } from 'next-intl';
import messages from '@/messages/en.json';
import { setRequestLocale } from 'next-intl/server';

// SEO Metadata
export const metadata: Metadata = {
  title: '404 | Page Not Found',
  description: 'The page you are looking for does not exist.',
  robots: {
    index: false,
    follow: true,
  },
  openGraph: {
    title: '404 | Page Not Found',
    description: 'The page you are looking for does not exist.',
    type: 'website',
  },
};

export default function NotFound() {
  // Set the default request locale to enable translation resolution
  setRequestLocale('en');
  
  // Fetch authentication frames from server-side
  const frames = getAnimationFrames();

  return (
    <NextIntlClientProvider locale="en" messages={messages}>
      <div className="flex flex-col min-h-screen bg-white">
        <Navbar />
        <div className="flex-grow">
          <NotFoundClient frames={frames} />
        </div>
        <Footer />
      </div>
    </NextIntlClientProvider>
  );
}

