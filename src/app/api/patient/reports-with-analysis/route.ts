import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function GET() {
  const session = await auth();

  if (!session || session.user.role !== "PATIENT") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id;
  const userEmail = session.user.email!;

  try {
    // 1. Fetch current reports and assessments
    const history = await prisma.patientHistory.findMany({
      where: { patientId: userId },
      orderBy: { createdAt: "desc" },
    });

    const assessment = await prisma.riskAssessment.findFirst({
      where: { email: userEmail },
      orderBy: { createdAt: "asc" },
    });

    const currentReportIds = history.map(h => h.id);
    if (assessment) currentReportIds.push(assessment.id);

    // 2. Check for existing analysis
    const existingAnalysis = await prisma.reportAnalysis.findUnique({
      where: { patientId: userId }
    });

    // 3. Logic Decision
    let finalAnalysis = existingAnalysis?.analysis;
    let isCached = true;

    const cachedIds = existingAnalysis?.reportIds as string[] || [];
    const newReportIds = currentReportIds.filter(id => !cachedIds.includes(id));

    // Trigger if no analysis exists OR there are new reports/assessments
    if (!existingAnalysis || newReportIds.length > 0) {
      isCached = false;
      
      // Determine if it's full or incremental
      const isIncremental = !!existingAnalysis && newReportIds.length > 0;
      
      // Fetch data for the new reports ONLY if incremental
      const newReportsToAnalyze = history.filter(h => newReportIds.includes(h.id));
      const newAssessmentAnalyze = assessment && newReportIds.includes(assessment.id) ? assessment : null;

      // 4. Call Gemini
      const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

      const prompt = isIncremental 
        ? `You are a specialized Oncology Medical Assistant. 
           EXISTING ANALYSIS: ${JSON.stringify(existingAnalysis.analysis)}
           NEW REPORTS: ${JSON.stringify(newReportsToAnalyze)}
           NEW ASSESSMENT: ${JSON.stringify(newAssessmentAnalyze)}
           
           COMPLETELY UPDATE the existing analysis based on these NEW reports/assessments.
           If clinical history is empty but an assessment is present, focus on the assessment findings.
           Do NOT rewrite previous insights if they are still valid, but ADJUST trends and summary to include the new data.
           
           CRITICAL: The "stabilityTrend" dates MUST be in ISO 8601 format (YYYY-MM-DD).
           
           Return ONLY the valid JSON structure:
           {
             "summary": "Brief empathetic overview",
             "riskLevel": 0-100,
             "issues": ["List of concerns"],
             "improvements": ["Positive trends"],
             "stabilityTrend": [{"date": "YYYY-MM-DD", "score": 0-100}],
             "nextSteps": ["Concrete actions"]
           }`
        : `You are a specialized Oncology Medical Assistant.
           PATIENT DATA: ${JSON.stringify({ history, assessment })}
           
           Analyze all available medical records (clinical history and risk assessments) to provide a comprehensive health summary and stability trend.
           IMPORTANT: If the clinical history is currently EMPTY, perform the full analysis based solely on the provided risk assessment data.
           
           CRITICAL: The "stabilityTrend" dates MUST be in ISO 8601 format (YYYY-MM-DD).
           
           Return ONLY the valid JSON structure:
           {
             "summary": "Brief empathetic overview",
             "riskLevel": 0-100,
             "issues": ["List of concerns"],
             "improvements": ["Positive trends"],
             "stabilityTrend": [{"date": "YYYY-MM-DD", "score": 0-100}],
             "nextSteps": ["Concrete actions"]
           }`;

      try {
        const result = await model.generateContent(prompt);
        const responseText = result.response.text();
        const cleanedJson = responseText.replace(/```json|```/g, "").trim();
        finalAnalysis = JSON.parse(cleanedJson);

        // 5. Update/Create Cache
        await prisma.reportAnalysis.upsert({
          where: { patientId: userId },
          update: {
            analysis: finalAnalysis as any,
            reportIds: currentReportIds,
            lastAnalyzedAt: new Date(),
          },
          create: {
            patientId: userId,
            analysis: finalAnalysis as any,
            reportIds: currentReportIds,
            lastAnalyzedAt: new Date(),
          }
        });
      } catch (parseError) {
        console.error("Gemini/Prisma Error:", parseError);
        // Fallback to existing or a basic structure if it was null
        if (!finalAnalysis) {
            finalAnalysis = {
                summary: "We are currently processing your medical records to provide personalized insights.",
                riskLevel: 0,
                issues: ["Analysis in progress"],
                improvements: ["Checking for trends"],
                stabilityTrend: [],
                nextSteps: ["Keep your profile updated"]
            };
        }
      }
    }

    return NextResponse.json({
      reports: history.map(h => ({
        id: h.id,
        date: h.createdAt,
        title: h.submissionType === 'prescription_upload' ? "Prescription" : "Report",
        status: h.status
      })),
      events: [
        ...history.map(h => ({
            id: h.id,
            date: h.createdAt.toISOString(),
            title: h.submissionType === 'prescription_upload' ? "Prescription" : "Diagnosis Report",
            type: 'report' as const,
            status: h.status as string,
        })),
        ...(assessment ? [{
            id: assessment.id,
            date: assessment.createdAt.toISOString(),
            title: "Risk Assessment",
            type: 'risk_assessment' as const,
            status: assessment.bucket,
        }] : [])
      ].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
      analysis: finalAnalysis,
      isCached
    });

  } catch (error) {
    console.error("Reports API Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
