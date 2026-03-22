import { NextResponse } from "next/server";
import { auth } from "@/auth";
import prisma from "@/lib/prisma";

export async function GET() {
  const session = await auth();

  if (!session || session.user.role !== "PATIENT") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const userId = session.user.id;

    // 1. Fetch Patient History (Reports)
    const history = await prisma.patientHistory.findMany({
      where: { patientId: userId },
      orderBy: { createdAt: "desc" },
    });

    // 2. Fetch Risk Assessment (Initial)
    const assessment = await prisma.riskAssessment.findFirst({
      where: { 
        email: session.user.email 
      },
      orderBy: { createdAt: "asc" },
    });

    // 3. Fetch Prescription Records
    const prescriptions = await prisma.prescriptionRecord.findMany({
      where: { 
        riskAssessment: {
          email: session.user.email
        }
      },
      orderBy: { createdAt: "desc" },
    });

    // Transform data for the frontend
    const reports = history.map(item => ({
      id: item.id,
      date: item.createdAt,
      title: item.submissionType === "prescription_upload" ? "Prescription Uploaded" : "Diagnosis Report",
      type: "report",
      status: item.status,
    }));

    const events = [
      ...reports,
    ];

    if (assessment) {
      events.push({
        id: assessment.id,
        date: assessment.createdAt,
        title: "Initial Risk Assessment",
        type: "risk_assessment",
        status: assessment.bucket,
      } as any);
    }

    return NextResponse.json({
      events: events.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
      riskAssessmentDate: assessment?.createdAt || null,
      recentReports: reports.slice(0, 2),
    });
  } catch (error) {
    console.error("[REPORTS_GET_ERROR]", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
