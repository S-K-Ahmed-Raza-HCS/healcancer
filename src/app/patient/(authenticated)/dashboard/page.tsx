import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { DashboardContent } from "@/components/patient/dashboard/DashboardContent";
import { DashboardSkeleton } from "@/components/patient/dashboard/DashboardSkeleton";

export default async function PatientDashboardPage() {
  const session = await auth();

  if (!session || session.user.role !== "PATIENT") {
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
