"use server";

import prisma from "@/lib/prisma";
import { auth } from "@/auth";
import { z } from "zod";
import { revalidatePath } from "next/cache";

const PrescriptionSchema = z.object({
  riskAssessmentId: z.string().min(1),
  tests: z.array(z.object({
    name: z.string(),
    category: z.string(),
    description: z.string()
  })),
  diagnosis: z.string().optional(),
  medications: z.array(z.object({
    name: z.string(),
    dosage: z.string(),
    frequency: z.string(),
    duration: z.string()
  })).optional(),
  notes: z.string().min(1),
  audioUrl: z.string().optional(),
});

export async function createPrescription(formData: z.infer<typeof PrescriptionSchema>) {
  try {
    const session = await auth();
    if (!session || session.user.role !== "DOCTOR") {
      throw new Error("Unauthorized: Only doctors can create prescriptions");
    }

    const { riskAssessmentId, tests, diagnosis, medications, notes, audioUrl } = PrescriptionSchema.parse(formData);

    // @ts-ignore
    const prescription = await prisma.prescription.create({
      data: {
        riskAssessmentId,
        doctorId: session.user.id,
        tests: tests as any,
        diagnosis,
        medications: medications as any,
        notes,
        audioUrl,
      },
    });

    revalidatePath("/doctor/dashboard");
    return { success: true, prescription };
  } catch (error) {
    console.error("Error creating prescription:", error);
    return { success: false, error: error instanceof Error ? error.message : "Failed to create prescription" };
  }
}
