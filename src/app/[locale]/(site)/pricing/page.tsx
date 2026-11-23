import React from 'react';
import { notFound } from 'next/navigation';
import styles from './pricing.module.css';
import PricingHeader from '@/components/pricing/PricingHeader';
import PricingCard from '@/components/pricing/PricingCard';

import { getTranslations } from 'next-intl/server';
import { useTranslations } from 'next-intl';
import { buildLocaleAlternates } from '@/lib/seo';

// Set to true when ready to launch the pricing page in the future
const IS_PRICING_ACTIVE = false;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  if (!IS_PRICING_ACTIVE) {
    notFound();
  }

  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Pricing.Metadata' });
  return {
    title: t('title'),
    description: t('description'),
    alternates: buildLocaleAlternates(locale, '/pricing'),
  };
}

export default function PricingPage() {
  if (!IS_PRICING_ACTIVE) {
    notFound();
  }

  const t = useTranslations('Pricing');

  const plans = [
    {
      title: t('plan1.title'),
      description: t('plan1.description'),
      price: t('plan1.price'),
      pricePeriod: t('plan1.pricePeriod'),
      valueProp: t('plan1.valueProp'),
      tierClass: styles.freeTier,
      buttonText: t('plan1.buttonText'),
      buttonLink: "#",
      buttonClass: styles.btnOutline,
      features: [
        { title: t('plan1.features.f1.title'), description: t('plan1.features.f1.description') },
        { title: t('plan1.features.f2.title'), description: t('plan1.features.f2.description') },
        { title: t('plan1.features.f3.title'), description: t('plan1.features.f3.description') },
        { title: t('plan1.features.f4.title'), description: t('plan1.features.f4.description') },
        { title: t('plan1.features.f5.title'), description: t('plan1.features.f5.description') },
      ]
    },
    {
      title: t('plan2.title'),
      description: t('plan2.description'),
      price: t('plan2.price'),
      pricePeriod: t('plan2.pricePeriod'),
      valueProp: t('plan2.valueProp'),
      tierClass: styles.opinionTier,
      buttonText: t('plan2.buttonText'),
      buttonLink: "/onco-second-opinion-engine",
      buttonClass: styles.btnAccent,
      features: [
        { title: t('plan2.features.f1.title'), description: t('plan2.features.f1.description') },
        { title: t('plan2.features.f2.title'), description: t('plan2.features.f2.description') },
        { title: t('plan2.features.f3.title'), description: t('plan2.features.f3.description') },
        { title: t('plan2.features.f4.title'), description: t('plan2.features.f4.description') },
        { title: t('plan2.features.f5.title'), description: t('plan2.features.f5.description') },
      ]
    },
    {
      title: t('plan3.title'),
      description: t('plan3.description'),
      price: t('plan3.price'),
      pricePeriod: t('plan3.pricePeriod'),
      valueProp: t('plan3.valueProp'),
      tierClass: styles.continuumTier,
      badge: t('plan3.badge'),
      buttonText: t('plan3.buttonText'),
      buttonLink: "/continuum-care",
      buttonClass: styles.btnPrimary,
      features: [
        { title: t('plan3.features.f1.title'), description: t('plan3.features.f1.description') },
        { title: t('plan3.features.f2.title'), description: t('plan3.features.f2.description') },
        { title: t('plan3.features.f3.title'), description: t('plan3.features.f3.description') },
        { title: t('plan3.features.f4.title'), description: t('plan3.features.f4.description') },
        { title: t('plan3.features.f5.title'), description: t('plan3.features.f5.description') },
        { title: t('plan3.features.f6.title'), description: t('plan3.features.f6.description') },
      ]
    }
  ];

  return (
    <div className={styles.container}>
      <div className={styles.pricingContainer}>
        <PricingHeader />
        
        <div className={styles.pricingGrid}>
          {plans.map((plan, index) => (
            <PricingCard key={index} {...plan} />
          ))}
        </div>
      </div>
    </div>
  );
}
