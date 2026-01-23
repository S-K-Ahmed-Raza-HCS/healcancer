
import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";
import { z } from "zod";

// Validator for POST payload
const historySchema = z.object({
    submissionType: z.enum(["diagnosed", "prescription_upload", "consultation"]),
    isAlreadyDiagnosed: z.boolean().optional(),
    cancerStage: z.string().optional(),
    prescriptionFiles: z.any().optional(), // JSON
    cloudinaryUrls: z.any().optional(), // JSON
    consultationRequested: z.boolean().optional(),
});

export async function GET(req: Request) {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const history = await prisma.patientHistory.findUnique({
            where: {
                patientId: session.user.id,
            },
        });

        return NextResponse.json({ history });
    } catch (error) {
        console.error("Error fetching patient history:", error);
        return NextResponse.json(
            { error: "Internal Server Error" },
            { status: 500 }
        );
    }
}

export async function POST(req: Request) {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await req.json();
        const result = historySchema.safeParse(body);

        if (!result.success) {
            return NextResponse.json(
                { error: "Invalid data", details: result.error.format() },
                { status: 400 }
            );
        }

        const {
            submissionType,
            isAlreadyDiagnosed,
            cancerStage,
            prescriptionFiles,
            cloudinaryUrls,
            consultationRequested,
        } = result.data;

        // Check if history already exists
        const existingHistory = await prisma.patientHistory.findUnique({
            where: { patientId: session.user.id },
        });

        if (existingHistory) {
            return NextResponse.json(
                { error: "Patient history already submitted" },
                { status: 409 }
            );
        }

        // Create new record
        const history = await prisma.patientHistory.create({
            data: {
                patientId: session.user.id,
                submissionType,
                isAlreadyDiagnosed,
                cancerStage,
                prescriptionFiles,
                cloudinaryUrls,
                consultationRequested,
                status: "pending",
            },
        });

        // Check if analysis details were provided from frontend
        const { analysisDetails } = body;

        if (analysisDetails) {
            try {
                await prisma.patientHistoryDetails.create({
                    data: {
                        historyId: history.id,
                        drugExtracts: analysisDetails.drugExtracts || [],
                        diagnosticProcedures: analysisDetails.diagnosticProcedures || [],
                        surgicalRadiation: analysisDetails.surgicalRadiation || [],
                    }
                });
            } catch (saveError) {
                console.error("Failed to save provided analysis details:", saveError);
            }
        }
        // Trigger Gemini Analysis if there are files (cloudinaryUrls) AND no details provided
        else if (cloudinaryUrls) {
            // Normalize input to an array of URL strings
            let urlsToAnalyze: string[] = [];

            if (Array.isArray(cloudinaryUrls)) {
                // Handle array of strings or objects
                urlsToAnalyze = cloudinaryUrls.map((item: any) => {
                    if (typeof item === 'string') return item;
                    if (typeof item === 'object' && item?.secure_url) return item.secure_url;
                    return null;
                }).filter(Boolean);
            } else if (typeof cloudinaryUrls === 'string') {
                urlsToAnalyze = [cloudinaryUrls];
            } else if (typeof cloudinaryUrls === 'object' && cloudinaryUrls !== null) {
                // Handle single Cloudinary result object
                if (cloudinaryUrls.secure_url) {
                    urlsToAnalyze = [cloudinaryUrls.secure_url];
                }
            }

            if (urlsToAnalyze.length > 0) {
                try {
                    const { analyzeMedicalDocuments } = await import("@/lib/gemini");
                    const analysisResult = await analyzeMedicalDocuments(urlsToAnalyze);

                    await prisma.patientHistoryDetails.create({
                        data: {
                            historyId: history.id,
                            drugExtracts: analysisResult.drugExtracts,
                            diagnosticProcedures: analysisResult.diagnosticProcedures,
                            surgicalRadiation: analysisResult.surgicalRadiation,
                        }
                    });
                } catch (analysisError) {
                    console.error("Failed to analyze documents:", analysisError);
                }
            }
        }

        return NextResponse.json({ success: true, history }, { status: 201 });
    } catch (error) {
        console.error("Error submitting patient history:", error);
        return NextResponse.json(
            { error: "Internal Server Error" },
            { status: 500 }
        );
    }
}
