import React from 'react';
import styles from '@/app/[locale]/(site)/pricing/pricing.module.css';

export default function PricingHeader() {
  return (
    <header className={styles.headerSection}>
      <h1>Care that puts <span>your family first.</span></h1>
      <p>At Heal Cancer Support, our core mission is simple: no family should have to fight cancer in the dark due to financial barriers. That is why our foundational risk scans, report decoders, and concierge triage will always be completely free.</p>
      
      <div className={styles.missionStatement}>
        <strong>Why charge at all?</strong> When you require deep, oncologist-level validation or daily human companionship, we charge a nominal fee (just ₹599 or ₹999). This tiny fraction of standard medical costs allows us to sustain the platform—while ultimately saving your family lakhs of rupees by preventing unnecessary tests, optimizing treatments, and avoiding emergency room visits. <strong>We are here to help you heal, emotionally and financially.</strong>
      </div>
    </header>
  );
}
