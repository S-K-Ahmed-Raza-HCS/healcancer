import prisma from "@/lib/prisma";

export async function getPatientDashboardData(userId: string) {
  const patient = await prisma.patient.findUnique({
    where: { id: userId },
    include: {
      history: {
        include: {
          treatmentPlan: {
            orderBy: { createdAt: "desc" },
            take: 1,
          },
        },
      },
    },
  });

  if (!patient) {
    throw new Error("Patient not found");
  }

  // Get the latest treatment plan
  const latestPlan = patient.history?.treatmentPlan?.[0];

  // Get any high-risk alerts from RiskAssessment
  const latestAlert = await prisma.riskAssessment.findFirst({
    where: { 
      name: patient.name,
      bucket: { in: ["HIGH", "URGENT", "DANGEROUS"] }
    },
    orderBy: { createdAt: "desc" }
  });

  // Extract location from address JSON
  let location = "Not set";
  const patientData = patient as any;
  if (patientData.address && typeof patientData.address === 'object') {
      const addr = patientData.address;
      if (addr.city && addr.state) {
          location = `${addr.city}, ${addr.state}`;
      } else if (addr.city) {
          location = addr.city;
      }
  }

  // Derive next medicine (mock logic for now based on treatment plan existence)
  const nextMedicine = latestPlan ? "Morning Dosage (9:00 AM)" : null;

  return {
    name: patient.name,
    patientId: patientData.patientId || "HCS-12345678",
    profileImage: patientData.profileImageUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(patient.name || 'HCS')}`,
    location: location,
    phone: patientData.phoneNumber || "No phone linked",
    nextAppointment: latestPlan?.followUpDate ? latestPlan.followUpDate.toISOString() : null,
    nextMedicine: nextMedicine,
    urgentAlert: latestAlert ? latestAlert.bucket : null,
  };
}
