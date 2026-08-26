import { auth } from "@/auth";
import DashboardClient from "@/components/patient-centric/dashboard/DashboardClient";

export default async function PatientCentricDashboardPage() {
  const session = await auth();
  const userName = session?.user?.name || "Patient";

  return (
    <DashboardClient userName={userName} />
  );
}
