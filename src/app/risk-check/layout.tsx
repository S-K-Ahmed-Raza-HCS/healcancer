import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Free Cancer Risk Check | Heal Cancer Support',
  description: 'A quick, structured cancer risk awareness screening tool for individuals and families by Heal Cancer Support.',
  alternates: {
    canonical: '/risk-check',
  },
};

export default function RiskCheckLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

