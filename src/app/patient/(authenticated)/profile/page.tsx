import { auth } from "@/auth";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { ProfileForm } from "@/components/patient/profile/ProfileForm";
import { Sidebar } from "@/components/patient/Sidebar";
import { Topbar } from "@/components/patient/Topbar";

export default async function PatientProfilePage() {
  const session = await auth();

  if (!session || session.user?.role !== "PATIENT") {
    redirect("/patient/login");
  }

  const patient = await prisma.patient.findUnique({
    where: { id: session.user.id },
  });

  if (!patient) {
    redirect("/patient/login");
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 px-8 py-4">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Access Your Patient Portal</h1>
        <p className="text-gray-500">Manage your personal information, medical history, and health preferences.</p>
      </div>
      
      <ProfileForm initialData={JSON.parse(JSON.stringify(patient))} />
    </div>
  );
}
