import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifySessionToken } from "@/lib/session-token";

export default async function LabLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const goSession = cookieStore.get("healcancer_session")?.value;

  if (!goSession) {
    redirect("/staff/login");
  }

  const verified = verifySessionToken(goSession);
  if (!verified) {
    redirect("/staff/login");
  }

  if (verified.role !== "LAB_OWNER" && verified.role !== "SUPERADMIN") {
    redirect("/");
  }

  if (verified.mustChangePassword) {
    redirect("/auth/change-password");
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {children}
    </div>
  );
}
