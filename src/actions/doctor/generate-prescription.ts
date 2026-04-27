"use server";

import prisma from "@/lib/prisma";
import { auth } from "@/auth";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { generatePrescriptionPDFBuffer, getPrescriptionHTML, getPublicAssetDataUri } from "@/lib/pdf-generator";
import cloudinary, { uploadToCloudinary } from "@/lib/cloudinary";

const PrescriptionRecordSchema = z.object({
  riskAssessmentId: z.string().min(1),
  tests: z.array(z.object({
    id: z.string(),
    name: z.string(),
    category: z.string(),
    description: z.string()
  })).min(1, "At least one diagnostic test is required to finalize the prescription."),
  notes: z.string().optional(),
  audioBase64: z.string().optional(), // Audio data as base64 string
});

export async function generatePrescription(data: z.infer<typeof PrescriptionRecordSchema>) {
  try {
    const session = await auth();
    if (!session || session.user.role !== "DOCTOR") {
      throw new Error("Unauthorized: Only doctors can finalize prescriptions");
    }

    const { riskAssessmentId, tests, notes, audioBase64 } = PrescriptionRecordSchema.parse(data);

    // 1. Fetch Patient and Doctor data for PDF rendering
    const assessment = await prisma.riskAssessment.findUnique({
      where: { id: riskAssessmentId }
    });

    if (!assessment) throw new Error("Risk assessment not found");

    const doctor = await prisma.user.findUnique({
       where: { id: session.user.id }
    });
    if (!doctor) throw new Error("Doctor account not found");

    const logoDataUri = await getPublicAssetDataUri("images/Heal_Cancer_Support_logo-removebg-preview.png");

    // 2. Generate PDF Buffer
    const html = getPrescriptionHTML({
      doctorName: `${doctor.firstName} ${doctor.lastName}`,
      qualification: doctor.qualification || "Oncologist",
      patientName: assessment.name,
      age: assessment.age,
      gender: assessment.gender,
      phone: assessment.phone,
      bucket: assessment.bucket,
      score: assessment.score || 0,
      reasons: assessment.reasons as string[] || [],
      tests: tests,
      notes: notes,
      logoUrl: logoDataUri,
    });

    const pdfBuffer = await generatePrescriptionPDFBuffer(html);
    if (!pdfBuffer || pdfBuffer.length < 500) {
      throw new Error("PDF generation produced an empty document");
    }

    // 3. Upload PDF to Cloudinary
    const timestamp = Date.now();
    const pdfName = `prescription-${riskAssessmentId}-${timestamp}.pdf`;
    const pdfUpload = await uploadToCloudinary(pdfBuffer, "prescriptions/pdf", pdfName, "raw");
    if (!pdfUpload?.url) {
      throw new Error("PDF upload failed (missing URL)");
    }
    // Signed download URL (works even if raw delivery is restricted)
    const pdfDownloadUrl = cloudinary.utils.private_download_url(pdfUpload.public_id, "pdf", {
      resource_type: "raw",
      type: "upload",
      secure: true,
    });

    // 4. Upload Audio to Cloudinary if provided
    let audioUrl = "";
    if (audioBase64) {
      const audioBuffer = Buffer.from(audioBase64.split(",")[1], "base64");
      const audioName = `doctor-audio-${riskAssessmentId}-${timestamp}.webm`;
      const audioUpload = await uploadToCloudinary(audioBuffer, "prescriptions/audio", audioName, "video"); // video type for webm
      audioUrl = audioUpload.url;
    }

    // 5. Save Record to Database
    // @ts-ignore
    const record = await prisma.prescriptionRecord.create({
      data: {
        riskAssessmentId,
        doctorId: session.user.id,
        pdfUrl: pdfUpload.url,
        audioUrl,
        tests: tests as any,
        notes,
      }
    });

    // 6. Update RiskAssessment status to CLOSED/COMPLETED (optional but good practice)
    // For now we keep it as 1 or 2 as per existing triage logic, 
    // but maybe we can mark it as 'Processed' in a more granular way later.

    revalidatePath("/doctor/dashboard");
    return { 
      success: true, 
      pdfUrl: pdfDownloadUrl || pdfUpload.url,
      audioUrl,
      recordId: record.id 
    };

  } catch (error) {
    console.error("Prescription Finalization Error:", error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : "Failed to finalize prescription" 
    };
  }
}
