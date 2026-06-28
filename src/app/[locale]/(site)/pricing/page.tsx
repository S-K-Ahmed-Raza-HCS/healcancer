import React from 'react';
import styles from './pricing.module.css';
import PricingHeader from '@/components/pricing/PricingHeader';
import PricingCard from '@/components/pricing/PricingCard';

export const metadata = {
  title: 'Heal Cancer Support - Care Plans',
  description: 'Pricing plans for Heal Cancer Support, offering emotional and financial help.',
};

export default function PricingPage() {
  const plans = [
    {
      title: "Foundation & Clarity Lite",
      description: "Because nobody should be confused by their own medical reports. Essential tools for every family, completely free.",
      price: "₹0",
      pricePeriod: "/ forever",
      valueProp: "Cost: Free. Value: Clarity and calm.",
      tierClass: styles.freeTier,
      buttonText: "Access Free Tools Now",
      buttonLink: "#",
      buttonClass: styles.btnOutline,
      features: [
        { title: "OncoClarity Lite", description: "Upload your pathology/radiology reports and get a 2-page plain-language AI summary instantly." },
        { title: "Check My Prescription Free", description: "Quick administrative upload tool." },
        { title: "AI Early-Screening Score", description: "Assess your baseline risk with our symptom survey." },
        { title: "Basic Cost Snapshot", description: "Get a ballpark price estimate for screenings in your city." },
        { title: "Limited WhatsApp Concierge", description: "Rule-based basic triage to guide your immediate next steps." },
      ]
    },
    {
      title: "Onco-Second Opinion",
      description: "Everything in the free tier, fully unlocked. Get absolute clinical certainty and a complete financial roadmap.",
      price: "₹599",
      pricePeriod: "/ complete report",
      valueProp: "Save thousands on unnecessary tests & treatments.",
      tierClass: styles.opinionTier,
      buttonText: "Get My Second Opinion",
      buttonLink: "https://www.healcancersupport.com/en/onco-second-opinion-engine",
      buttonClass: styles.btnAccent,
      features: [
        { title: "Second Opinion Snapshot", description: "Oncologist/Tumor board-grade review of your diagnosis and options." },
        { title: "Dose & Safety Review", description: "Critical safety checks confirming your chemotherapy dosing limits to minimize side effects." },
        { title: "Personalised Cost Plan", description: "An itemised breakdown of treatment costs with practical ways to reduce them (e.g., biosimilar alternatives)." },
        { title: "Hospital Negotiation Guide", description: "Patient-friendly scripts to help you discuss bills and find lower-cost centers safely." },
        { title: "Shareable Family Report", description: "A simple, clear summary you can share with your local doctor or worried relatives." },
      ]
    },
    {
      title: "Continuum Care",
      description: "Cancer doesn't stop between hospital visits, and neither do we. Your 24/7 personal care guardian at home.",
      price: "₹999",
      pricePeriod: "/ month",
      valueProp: "Priceless peace of mind for the entire family.",
      tierClass: styles.continuumTier,
      badge: "Your Daily Companion",
      buttonText: "Start My Care Journey",
      buttonLink: "https://www.healcancersupport.com/en/continuum-care",
      buttonClass: styles.btnPrimary,
      features: [
        { title: "Personal Care Companion", description: "A dedicated human support partner who stays connected with you to navigate day-to-day concerns." },
        { title: "Ongoing Symptom Guidance", description: "Daily check-ins with AI clinical triage. We step in before a complication becomes an emergency." },
        { title: "Nutrition & Daily Care", description: "Easy-to-follow, cancer-safe meal guidance designed to rebuild your strength." },
        { title: "Medicine Continuity", description: "Gentle reminders so medicines are taken on time and sourced reliably without stress." },
        { title: "Caregiver & Family Support", description: "Mental health space to help caregivers respond calmly and feel emotionally supported." },
        { title: "Financial Advocacy", description: "Government scheme routing (PM-JAY) and a monthly out-of-pocket savings report." },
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
