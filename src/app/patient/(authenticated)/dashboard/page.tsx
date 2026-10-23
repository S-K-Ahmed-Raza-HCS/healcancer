import { cookies } from "next/headers";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { DashboardContent } from "@/components/patient/dashboard/DashboardContent";
import { DashboardSkeleton } from "@/components/patient/dashboard/DashboardSkeleton";
import { verifySessionToken } from "@/lib/session-token";

export default async function PatientDashboardPage() {
  const session = await auth();
  const cookieStore = await cookies();
  const goSession = cookieStore.get("healcancer_session")?.value;

  let role = session?.user?.role;

  if (!role && goSession) {
    const verified = verifySessionToken(goSession);
    if (verified) {
      role = verified.role;
    }
  }

  if (!role || role !== "PATIENT") {
    redirect("/patient/login");
  }

  return (
    <div className="p-4 sm:p-8 max-w-[1600px] mx-auto w-full animate-in fade-in duration-1000">
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardContent />
      </Suspense>
    </div>
  );
}

