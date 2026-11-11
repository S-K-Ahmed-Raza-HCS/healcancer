import type { Metadata } from 'next';
import { NOINDEX_ROBOTS } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'For Individuals | Heal Cancer Support',
  robots: NOINDEX_ROBOTS,
};

export default function ForIndividuals() {
  return (
    <main className="min-h-screen bg-white">
    </main>
  );
}
