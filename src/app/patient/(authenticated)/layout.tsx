import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { PatientLayoutWrapper } from "@/components/patient/PatientLayoutWrapper";

export default async function PatientAuthenticatedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session || session.user.role !== "PATIENT") {
    redirect("/patient/login");
  }

  return (
    <PatientLayoutWrapper>
      {children}
    </PatientLayoutWrapper>
  );
}
