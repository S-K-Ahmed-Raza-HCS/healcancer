import prisma from "@/lib/prisma";
import { notFound, redirect } from "next/navigation";
import { PrescriptionBuilderClient } from "@/components/doctor/PrescriptionBuilderClient";
import { auth } from "@/auth";

export default async function PrescriptionPage({ params }: { params: Promise<{ riskId: string }> }) {
  const { riskId } = await params;
  const session = await auth();
  
  if (!session?.user?.id) {
    redirect("/staff/login");
  }

  const assessment = await prisma.riskAssessment.findUnique({
    where: { id: riskId }
  });

  if (!assessment) {
    notFound();
  }

  const doctor = await prisma.user.findUnique({
    where: { id: session.user.id }
  });

  return (
    <PrescriptionBuilderClient 
      assessment={assessment} 
      doctor={doctor || { firstName: "Doctor", lastName: "Unknown", qualification: "Medical Staff", id: session.user.id }} 
    />
  );
}
