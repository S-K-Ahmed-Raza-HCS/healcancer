import React from "react";
import { NOINDEX_ROBOTS } from "@/lib/seo";

export const metadata = {
  title: "Regional Coordinator Portal | Heal-Cancer",
  description: "International cancer screening triage, patient contact feed and specialist coordination",
  robots: NOINDEX_ROBOTS,
};

export default function RegionalRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
