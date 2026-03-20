import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { Sidebar } from "@/components/patient/Sidebar";
import { Topbar } from "@/components/patient/Topbar";

export default async function PatientDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session || session.user.role !== "PATIENT") {
    redirect("/patient/login");
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar />
      <div className="flex-1 ml-64 min-h-screen flex flex-col">
        <Topbar />
        <main className="flex-1 mt-20 p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
