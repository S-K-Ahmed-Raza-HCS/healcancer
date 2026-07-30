import React from 'react';
import styles from '@/app/[locale]/(site)/pricing/pricing.module.css';

import { useTranslations } from 'next-intl';

export default function PricingHeader() {
  const t = useTranslations('Pricing.Header');
  
  return (
    <header className={styles.headerSection}>
      <h1>{t('title_pt1')}<span>{t('title_pt2')}</span></h1>
      <p>{t('subtitle')}</p>
      
      <div className={styles.missionStatement}>
        <strong>{t('mission_pt1')}</strong>{t('mission_pt2')}<strong>{t('mission_pt3')}</strong>
      </div>
    </header>
  );
}
