import React from 'react';

export interface BlogSchemaProps {
  title: string;
  description: string;
  publishDate: string;
  modifiedDate?: string;
  authorName: string;
  authorTitle?: string;
  imageUrl?: string;
  url: string;
}

export default function BlogSchema({ blog }: { blog: BlogSchemaProps }) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "MedicalWebPage",
    "name": blog.title,
    "description": blog.description,
    "url": blog.url,
    "lastReviewed": blog.modifiedDate || blog.publishDate,
    "reviewedBy": {
      "@type": "Person",
      "name": blog.authorName,
      "jobTitle": blog.authorTitle || "Medical Contributor"
    },
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": blog.url
    },
    "image": blog.imageUrl || "https://healcancersupport.com/og-image.png"
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
