import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { SessionProvider } from "next-auth/react";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";
import Chatbot from "@/components/Chatbot";

const inter = Inter({ subsets: ["latin"] });
const playfairDisplay = Playfair_Display({ 
  subsets: ["latin"],
  variable: "--font-playfair-display",
  weight: ["400", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: "Affordable Cancer Treatment | Second Opinions | Heal Cancer",
  description:
    "India’s 1st AI-powered cancer platform. Save 40% on treatment costs. Get expert second opinions and access digital tumor boards. Trusted precision care.",
  openGraph: {
    title: "Affordable Cancer Treatment | Second Opinions | Heal Cancer",
    description: "India’s 1st AI-powered cancer platform. Save 40% on treatment costs. Get expert second opinions.",
    url: "https://healcancersupport.com",
    siteName: "Heal Cancer",
    images: [
      {
        url: "/og-image.png", // Ensure this image exists in public folder
        width: 1200,
        height: 630,
        alt: "Heal Cancer Platform",
      },
    ],
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Affordable Cancer Treatment | Heal Cancer",
    description: "Save 40% on cancer treatment costs with India’s 1st AI-powered platform.",
    images: ["/og-image.png"], // Ensure this image exists in public folder
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "MedicalOrganization",
        "@id": "https://healcancersupport.com/#organization",
        "name": "Heal Cancer",
        "url": "https://healcancersupport.com",
        "logo": {
          "@type": "ImageObject",
          "url": "https://healcancersupport.com/logo.png"
        },
        "contactPoint": {
          "@type": "ContactPoint",
          "telephone": "+91-8826993748",
          "contactType": "customer service",
          "areaServed": "IN"
        },
        "sameAs": [
          "https://twitter.com/healcancer",
          "https://facebook.com/healcancer",
           "https://www.linkedin.com/company/healcancersupport/?viewAsMember=true"
        ]
      },
      {
        "@type": "MedicalWebPage",
        "@id": "https://healcancersupport.com/#webpage",
        "url": "https://healcancersupport.com",
        "name": "Heal Cancer - Affordable AI-Powered Cancer Care",
        "description": "India’s 1st AI-powered cancer platform. Save 40% on treatment costs. Get expert second opinions.",
        "isPartOf": { "@id": "https://healcancersupport.com/#organization" },
        "about": {
          "@type": "MedicalSpecialty",
          "name": "Oncology"
        }
      }
    ]
  };

  return (
    <ClerkProvider>
      <html lang="en">
        <body className={`${inter.className} ${playfairDisplay.variable}`}>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
          />
          <SessionProvider>
            {children}
            <Chatbot />
            <Analytics />
            <SpeedInsights />
          </SessionProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
