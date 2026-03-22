import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { Sidebar } from "@/components/patient/Sidebar";
import { Topbar } from "@/components/patient/Topbar";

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
    <div className="min-h-screen bg-gray-50/50">
      <Sidebar />
      <div className="pl-64">
        <Topbar />
        <main className="pt-20">
          {children}
        </main>
      </div>
    </div>
  );
}
