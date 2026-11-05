import React from "react";

export const metadata = {
  title: "Regional Coordinator Portal | Heal-Cancer",
  description: "International cancer screening triage, patient contact feed and specialist coordination",
};

export default function RegionalRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
