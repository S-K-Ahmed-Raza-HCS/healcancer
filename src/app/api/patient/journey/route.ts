import { NextResponse } from "next/server";
import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { JourneyEvent, Milestone } from "@/lib/schemas/journey";

export async function GET() {
  const session = await auth();

  if (!session || session.user.role !== "PATIENT") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const userId = session.user.id;
    const userEmail = session.user.email;

    const history = await prisma.patientHistory.findMany({
      where: { patientId: userId },
      orderBy: { createdAt: "desc" },
    });

    const assessments = await prisma.riskAssessment.findMany({
      where: { email: userEmail },
      orderBy: { createdAt: "desc" },
    });

    const prescriptions = await prisma.prescriptionRecord.findMany({
      where: { riskAssessment: { email: userEmail } },
      orderBy: { createdAt: "desc" },
    });

    const analyses = await prisma.reportAnalysis.findMany({
      where: { patientId: userId },
      orderBy: { createdAt: "desc" },
    });

    const hasRiskAssessment = assessments.length > 0;
    const hasConsultation = prescriptions.length > 0;
    
    let hasTreatment = history.length > 0;
    let treatmentEventsCount = history.length;
    prescriptions.forEach((p: any) => {
      if (p.tests && Object.keys(p.tests).length > 0) {
        hasTreatment = true;
        treatmentEventsCount += 1;
      }
    });

    const hasReports = history.some(h => true); // Reports basically equals history presence given DB schema mapping
    const reportEventsCount = history.length;
    
    const hasAnalysis = analyses.length > 0;
    const latestAnalysisData: any = hasAnalysis ? analyses[0].analysis : null;

    let recoveryMet = false;
    let improvementScore = 0;
    let analysisConfidence = 0;
    let highRisk = false;

    if (hasAnalysis && latestAnalysisData) {
      analysisConfidence = latestAnalysisData.confidence ? Math.round(latestAnalysisData.confidence * 100) : 85; 
      
      const isImproved = latestAnalysisData.improvement === true || latestAnalysisData.status === "improving";
      const notHighRisk = latestAnalysisData.severity !== "high" && latestAnalysisData.riskLevel !== "HIGH";
      const criticalEmpty = !latestAnalysisData.criticalIssues || latestAnalysisData.criticalIssues.length === 0;

      highRisk = !notHighRisk;

      if (isImproved && notHighRisk && criticalEmpty) {
        recoveryMet = true;
        improvementScore = 100;
      } else if (isImproved) {
        improvementScore = 60;
      } else {
        improvementScore = 30;
      }
    }

    const stageStatus = [hasRiskAssessment, hasConsultation, hasTreatment, hasReports, hasAnalysis, recoveryMet];
    let latestActiveIndex = -1;
    for (let i = 5; i >= 0; i--) {
      if (stageStatus[i]) {
        latestActiveIndex = i;
        break;
      }
    }

    const treatPct = Math.min(100, treatmentEventsCount * 33);
    const reportsPct = Math.min(100, reportEventsCount * 25);

    const m = (index: number, id: string, title: string, desc: string, fillLogic: number, colorClass: string): Milestone => {
      let status: "completed" | "active" | "upcoming" = "upcoming";

      const fallbackNoAnalysis = !hasAnalysis && (id === "monitoring" || id === "recovery");
      const fallbackNoReports = !hasReports && index > 1;

      if (fallbackNoAnalysis || fallbackNoReports) {
        return { id, title, description: desc, percentage: 0, status: "upcoming", color: "text-slate-400" };
      }

      if (index === latestActiveIndex) status = "active";
      else if (index < latestActiveIndex && stageStatus[index]) status = "completed";

      return {
        id,
        title,
        description: desc,
        percentage: status === "completed" ? 100 : status === "upcoming" ? 0 : fillLogic,
        status,
        color: colorClass
      }
    };

    const milestones: Milestone[] = [
      m(0, "assessment", "Assessment", "Initial risk profiling", 100, "text-blue-500"),
      m(1, "consultation", "Consultation", "Doctor engagement", 100, "text-emerald-500"),
      m(2, "treatment", "Treatment", "Medical protocols", treatPct, "text-purple-500"),
      m(3, "reports", "Reports", "Review of diagnostics", reportsPct, "text-amber-500"),
      m(4, "monitoring", "Monitoring", "Algorithmic tracking", analysisConfidence, "text-rose-500"),
      m(5, "recovery", "Recovery", "Health stabilization", improvementScore, "text-indigo-500"),
    ];

    const events: JourneyEvent[] = [];

    history.forEach((h: any) => {
      events.push({
        id: `hist-${h.id}`,
        date: h.createdAt.toISOString(),
        type: "report",
        title: h.submissionType === "prescription_upload" ? "Prescription Uploaded" : "Medical Report",
        description: h.additionalNotes || "Analysis report submitted to system.",
        status: h.status === "pending" || h.status === "in_review" ? "upcoming" : "completed",
        healthScore: latestAnalysisData?.overallScore || 70, 
        sourceRefId: h.id,
      });
    });

    assessments.forEach((a: any) => {
      events.push({
        id: `assess-${a.id}`,
        date: a.createdAt.toISOString(),
        type: "assessment",
        title: "Risk Assessment Complete",
        description: a.recommendedAction || "Risk assessment questionnaire completed.",
        status: "completed",
        healthScore: a.score || 70,
        sourceRefId: a.id,
      });
    });

    prescriptions.forEach((p: any) => {
      events.push({
        id: `presc-${p.id}`,
        date: p.createdAt.toISOString(),
        type: "consultation",
        title: "Doctor Consultation",
        description: p.notes || "Consultation with a verified specialist.",
        status: "completed",
        healthScore: latestAnalysisData?.overallScore || 75,
        sourceRefId: p.id,
      });
    });

    events.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return NextResponse.json({ events, milestones });
  } catch (error: any) {
    console.error("[JOURNEY_GET_ERROR]", error);
    return NextResponse.json({ error: "Internal Server Error", details: error.message }, { status: 500 });
  }
}
