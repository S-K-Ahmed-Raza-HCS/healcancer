import { Metadata } from 'next';
import { getAnimationFrames } from '@/lib/frame-utils';
import NotFoundClient from '@/components/NotFoundClient';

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
  // Fetch authentication frames from server-side
  const frames = getAnimationFrames();

  return <NotFoundClient frames={frames} />;
}
