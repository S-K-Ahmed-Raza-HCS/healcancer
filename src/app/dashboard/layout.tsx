import type { Metadata } from "next";
import { cookies } from "next/headers";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { verifySessionToken } from "@/lib/session-token";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Lock } from "lucide-react";
import Link from "next/link";
import { NOINDEX_ROBOTS } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Admin Dashboard | Heal Cancer Support",
  robots: NOINDEX_ROBOTS,
};

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  const cookieStore = await cookies();
  const goSession = cookieStore.get("healcancer_session")?.value;

  let role: string | null = session?.user?.role || null;
  let mustChangePassword = Boolean(session?.user?.mustChangePassword);

  // Verify Go backend JWT session cookie cryptographically if NextAuth session is absent
  if (!role && goSession) {
    const verified = verifySessionToken(goSession);
    if (verified) {
      role = verified.role;
      mustChangePassword = Boolean(verified.mustChangePassword);
    }
  }

  // 1. Enforce Authentication
  if (!role) {
    redirect("/staff/login");
  }

  // 2. Force password change if required
  if (mustChangePassword) {
    redirect("/auth/change-password");
  }

  // 3. Enforce Role: Must be ADMIN or SUPERADMIN
  const isApproved = role === "ADMIN" || role === "SUPERADMIN";

  if (!isApproved) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-gray-50">
        <div className="bg-white p-8 rounded-xl shadow-md text-center max-w-md mx-4">
          <Lock className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h1>
          <p className="text-gray-600 mb-6">
            Your account is pending approval or lacks sufficient privileges. You must be an Admin or Superadmin to access this dashboard.
          </p>
          <div className="flex justify-center gap-3">
            <Link
              href="/"
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold rounded-lg transition-colors"
            >
              Return Home
            </Link>
            <Link
              href="/staff/login"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition-colors"
            >
              Sign In with Another Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <DashboardShell role={role}>
      {children}
    </DashboardShell>
  );
}
