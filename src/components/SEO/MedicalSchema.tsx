import React from 'react';

export default function MedicalSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "MedicalOrganization",
    "@id": "https://healcancersupport.com/#organization",
    "name": "Heal Cancer Support",
    "url": "https://healcancersupport.com",
    "logo": "https://healcancersupport.com/logo.png",
    "description": "Empowering cancer patients with AI-powered oncology clarity, personalized guidance, second opinions, and supportive care resources.",
    "medicalSpecialty": "Oncology",
    "contactPoint": {
      "@type": "ContactPoint",
      "telephone": "+91-8826993748",
      "contactType": "patient support",
      "areaServed": "IN",
      "availableLanguage": ["English", "Hindi"]
    },
    "knowsAbout": [
      "Cancer Support",
      "Oncology Guidance",
      "Cancer Treatment Information",
      "Patient Care",
      "Second Opinions",
      "Tumor Board"
    ]
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
