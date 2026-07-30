import React from 'react';
import styles from '@/app/[locale]/(site)/pricing/pricing.module.css';
import { Link } from '@/i18n/routing';

export interface PricingFeature {
  title: string;
  description: string;
}

export interface PricingCardProps {
  title: string;
  description: string;
  price: string;
  pricePeriod: string;
  valueProp: string;
  features: PricingFeature[];
  buttonText: string;
  buttonLink: string;
  buttonClass: string;
  tierClass: string;
  badge?: string;
}

export default function PricingCard({
  title,
  description,
  price,
  pricePeriod,
  valueProp,
  features,
  buttonText,
  buttonLink,
  buttonClass,
  tierClass,
  badge
}: PricingCardProps) {
  return (
    <div className={`${styles.card} ${tierClass}`}>
      {badge && <div className={styles.badge}>{badge}</div>}
      <h3 className={styles.tierTitle}>{title}</h3>
      <p className={styles.tierDesc}>{description}</p>
      
      <div className={styles.priceBlock}>
        <div className={styles.price}>
          {price} <span>{pricePeriod}</span>
        </div>
        <div className={styles.valueProp}>{valueProp}</div>
      </div>
      
      <ul className={styles.featureList}>
        {features.map((feature, idx) => (
          <li key={idx}>
            <span className={styles.icon}>✓</span>
            <span>
              <strong>{feature.title}:</strong> {feature.description}
            </span>
          </li>
        ))}
      </ul>
      
      <Link href={buttonLink} className={`${styles.btn} ${buttonClass}`}>
        {buttonText}
      </Link>
    </div>
  );
}
