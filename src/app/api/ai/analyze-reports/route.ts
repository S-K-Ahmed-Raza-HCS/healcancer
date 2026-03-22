import { NextResponse } from "next/server";
import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST() {
  const session = await auth();

  if (!session || session.user.role !== "PATIENT") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const userId = session.user.id;
    const userEmail = session.user.email;

    // 1. Fetch Comprehensive Patient Data
    const patient = await prisma.patient.findUnique({
      where: { id: userId },
      include: {
        history: {
          include: {
            details: true,
            treatmentPlan: true,
          },
        },
      },
    }) as any;

    const assessment = await prisma.riskAssessment.findFirst({
      where: { email: userEmail },
      orderBy: { createdAt: "asc" },
    });

    if (!patient) {
        return NextResponse.json({ error: "Patient data not found" }, { status: 404 });
    }

    // 2. Prepare Context for Gemini
    const history = patient.history ? [patient.history] : [];
    
    const context = {
      patientInfo: {
        name: patient.name,
        gender: patient.gender,
        age: assessment?.age,
      },
      initialAssessment: assessment ? {
        bucket: assessment.bucket,
        reasons: assessment.reasons,
        score: assessment.score,
      } : null,
      medicalHistory: history.map((h: any) => ({
        date: h.createdAt,
        type: h.submissionType,
        extractedText: h.ocrRawExtractedText,
        aiSummary: h.details?.summary,
        plan: h.treatmentPlan?.map((p: any) => ({
            diagnosis: p.diagnosis,
            medications: p.medications,
        })),
      })),
    };

    // 3. AI Analysis Prompt
    const prompt = `
      You are an oncology assistant helping a patient understand their medical journey.
      Context: ${JSON.stringify(context)}

      Please analyze this patient's medical history and provide a summary in simple, empathetic, non-medical language.
      
      Respond STRICTLY in the following JSON format:
      {
        "summary": "A 2-3 sentence reassuring summary of the current health state.",
        "issues": ["List of 2-3 key issues detected, translated to simple terms"],
        "improvements": ["List of 2-3 areas that are improving or need focus"],
        "riskLevel": "LOW" | "MEDIUM" | "HIGH",
        "nextSteps": ["List of 2-3 actionable next steps for the patient"],
        "trends": {
          "healthScore": [number, number, ...],
          "dates": ["YYYY-MM-DD", ...]
        }
      }

      The healthScore should be a number from 0 to 100 representing overall health stability based on the timeline of reports.
      Ensure the riskLevel matches the latest clinical findings.
      If there are no reports, base the analysis on the initial risk assessment.
    `;

    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Clean JSON response (Markdown markers)
    const jsonStr = text.replace(/```json|```/gi, "").trim();
    const analysis = JSON.parse(jsonStr);

    return NextResponse.json(analysis);
  } catch (error) {
    console.error("[AI_ANALYSIS_ERROR]", error);
    return NextResponse.json({ error: "Failed to generate AI analysis" }, { status: 500 });
  }
}
