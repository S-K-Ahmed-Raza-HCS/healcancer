import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/auth";

export async function POST(req: NextRequest) {
    const session = await auth();

    if (!session || !session.user || session.user.role !== 'DOCTOR') {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const body = await req.json();
        const { historyId, patientId, diagnosis, medications, notes, followUpDate } = body;

        if (!historyId || !patientId || !diagnosis) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        // Create the treatment plan
        const treatmentPlan = await prisma.treatmentPlan.create({
            data: {
                doctorId: session.user.id,
                patientHistoryId: historyId,
                // patientId: patientId, // Removed as it is not in the TreatmentPlan model
                diagnosis,
                medications: medications, // JSON array
                notes,
                followUpDate: followUpDate ? new Date(followUpDate) : null
            }
        });

        // Update the patient history status to 'reviewed' or 'completed' if applicable
        // For now, let's toggle status to 'in_review' or similar if it was pending
        await prisma.patientHistory.update({
            where: { id: historyId },
            data: {
                status: 'in_review' // Or 'completed', depending on workflow. 'in_review' implies active treatment.
            }
        });

        return NextResponse.json({
            message: "Treatment plan created successfully",
            planId: treatmentPlan.id
        });

    } catch (e) {
        console.error("Failed to create treatment plan:", e);
        return NextResponse.json({ error: "Failed to create treatment plan" }, { status: 500 });
    }
}
