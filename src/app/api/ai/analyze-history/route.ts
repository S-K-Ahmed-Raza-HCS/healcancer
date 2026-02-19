import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/auth";
import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = process.env.GEMINI_API_KEY!;
const genAI = new GoogleGenerativeAI(apiKey);

export async function POST(req: NextRequest) {
    const session = await auth();
    // @ts-ignore
    if (!session || session.user.role !== 'DOCTOR') {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const { historyId } = await req.json();

        if (!historyId) {
            return NextResponse.json({ error: "History ID is required" }, { status: 400 });
        }

        // 1. Check if analysis already exists
        const existingDetails = await prisma.patientHistoryDetails.findUnique({
            where: { historyId }
        });

        if (existingDetails) {
            // Check if summary is missing (from old analysis)
            if (!existingDetails.summary) {
                console.log("Existing analysis found but missing summary. Re-analyzing...");
                // Delete existing to allow re-creation
                await prisma.patientHistoryDetails.delete({
                    where: { id: existingDetails.id }
                });
            } else {
                return NextResponse.json({
                    message: "Analysis retrieved from cache",
                    data: existingDetails
                });
            }
        }

        // 2. Fetch OCR text
        const history = await prisma.patientHistory.findUnique({
            where: { id: historyId },
            select: { ocrRawExtractedText: true }
        });

        if (!history || !history.ocrRawExtractedText) {
            console.log("No OCR text found for historyId:", historyId);
            return NextResponse.json({ error: "No OCR text found to analyze" }, { status: 404 });
        }

        console.log(`Sending ${history.ocrRawExtractedText.length} chars to Gemini (model: gemini-1.5-flash)...`);

        // 3. Call Gemini
        const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
        const prompt = `
            Analyze the following medical text (OCR extraction from patient documents) and extract the following entities into a rigidly structured JSON format:
            1. "summary": A professional 3-4 sentence clinical summary of the patient's condition, key history, and current plan.
            2. "drugExtracts": Array of objects { name, dosage, frequency, duration }.
            3. "diagnosticProcedures": Array of objects { testName, result, date }.
            4. "surgicalRadiation": Array of objects { procedure, date, notes }.

            If a field is missing, use null or empty string. Do not hallucinate.
            
            Text to analyze:
            "${history.ocrRawExtractedText}"

            Output ONLY valid JSON.
        `;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        // Clean markdown code blocks if present
        const jsonString = text.replace(/```json/g, '').replace(/```/g, '').trim();
        const structuredData = JSON.parse(jsonString);

        // 4. Save to DB
        const savedDetails = await prisma.patientHistoryDetails.create({
            data: {
                historyId,
                drugExtracts: structuredData.drugExtracts || [],
                diagnosticProcedures: structuredData.diagnosticProcedures || [],
                surgicalRadiation: structuredData.surgicalRadiation || [],
                summary: structuredData.summary || "No summary generated."
            }
        });

        return NextResponse.json({
            message: "Analysis complete",
            data: savedDetails
        });

    } catch (e: any) {
        console.error("AI Analysis Failed Detailed:", e);
        console.error("Error Stack:", e?.stack);
        // Check for specific Google AI error structure
        if (e?.response) {
            console.error("Google AI Response Error:", JSON.stringify(e.response, null, 2));
        }
        return NextResponse.json({
            error: "Failed to analyze document",
            details: e?.message || "Unknown error"
        }, { status: 500 });
    }
}
