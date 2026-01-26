import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FeedbackButton from "@/components/FeedbackButton";
import { ChevronRight } from "lucide-react";

const inter = Inter({ subsets: ["latin"] });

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
        <body className={inter.className}>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
          />
          <Navbar />
          {children}
          {/* Bottom Right Widget */}
          <div className="fixed bottom-8 right-8 z-40">
            <button className="bg-slate-900 text-white px-6 py-3 rounded-full font-bold flex items-center shadow-lg hover:bg-slate-800 transition-colors">
              <ChevronRight className="h-5 w-5 mr-2 rotate-180" />
              Request a call back
              <ChevronRight className="h-5 w-5 ml-2" />
            </button>
          </div>
          <Footer />
          <FeedbackButton />
        </body>
      </html>
    </ClerkProvider>
  );
}
