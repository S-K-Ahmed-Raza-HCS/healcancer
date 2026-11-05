import React from "react";
import { cookies } from "next/headers";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { verifySessionToken } from "@/lib/session-token";

export const metadata = {
  title: "Regional Coordinator Dashboard | Heal-Cancer",
  description: "International cancer screening triage, patient contact feed and specialist coordination",
};

export default async function RegionalDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  const cookieStore = await cookies();
  const goSession = cookieStore.get("healcancer_session")?.value;

  let role: string | null = session?.user?.role || null;
  let mustChangePassword = Boolean(session?.user?.mustChangePassword);

  // Verify Go backend JWT session cookie cryptographically if present
  if (goSession) {
    const verified = verifySessionToken(goSession);
    if (verified) {
      role = verified.role;
      mustChangePassword = Boolean(verified.mustChangePassword);
    }
  }

  // 1. Enforce Authentication
  if (!role) {
    redirect("/regional/login");
  }

  // 2. Strict Role Check (FOREIGN_ADMIN, ADMIN, or SUPERADMIN)
  const isAuthorized =
    role === "FOREIGN_ADMIN" || role === "ADMIN" || role === "SUPERADMIN";

  if (!isAuthorized) {
    redirect("/regional/login?error=forbidden");
  }

  // 3. Force password change if required
  if (mustChangePassword) {
    redirect("/auth/change-password");
  }

  return (
    <div className="min-h-screen h-screen w-full bg-[#F4F5F9] flex overflow-hidden">
      {children}
    </div>
  );
}
