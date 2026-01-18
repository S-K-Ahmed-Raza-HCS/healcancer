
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

        return NextResponse.json({ success: true, history }, { status: 201 });
    } catch (error) {
        console.error("Error submitting patient history:", error);
        return NextResponse.json(
            { error: "Internal Server Error" },
            { status: 500 }
        );
    }
}
