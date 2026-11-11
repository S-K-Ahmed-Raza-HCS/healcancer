import type { Metadata } from 'next';
import { NOINDEX_ROBOTS } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Healthcare Providers | Heal Cancer Support',
  robots: NOINDEX_ROBOTS,
};

export default function HealthcareProviders() {
  return (
    <main className="min-h-screen bg-white">
    </main>
  );
}
