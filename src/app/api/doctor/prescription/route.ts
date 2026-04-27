import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { generatePrescriptionPDFBuffer, getPrescriptionHTML, getPublicAssetDataUri } from "@/lib/pdf-generator";
import cloudinary, { uploadToCloudinary } from "@/lib/cloudinary";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session || session.user.role !== "DOCTOR") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await req.formData();
    const riskAssessmentId = formData.get("riskAssessmentId") as string;
    const tests = JSON.parse(formData.get("tests") as string);
    const notes = formData.get("notes") as string || "";
    const audioFile = formData.get("audioFile") as File | null;

    if (!riskAssessmentId || !tests) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // 1. Fetch Context
    const assessment = await prisma.riskAssessment.findUnique({
      where: { id: riskAssessmentId }
    });
    if (!assessment) throw new Error("Assessment not found");

    const doctor = await prisma.user.findUnique({
      where: { id: session.user.id }
    });

    const logoDataUri = await getPublicAssetDataUri("images/Heal_Cancer_Support_logo-removebg-preview.png");

    // 2. PDF Generation
    const html = getPrescriptionHTML({
      doctorName: `${doctor?.firstName} ${doctor?.lastName}`,
      qualification: doctor?.qualification || "Doctor",
      patientName: assessment.name,
      age: assessment.age,
      gender: assessment.gender,
      phone: assessment.phone,
      bucket: assessment.bucket,
      tests: tests,
      notes: notes,
      logoUrl: logoDataUri,
    });

    const pdfBuffer = await generatePrescriptionPDFBuffer(html);

    // 3. Uploads
    const timestamp = Date.now();
    const pdfUpload = await uploadToCloudinary(
      pdfBuffer, 
      "prescriptions/pdf", 
      `api-prescription-${riskAssessmentId}-${timestamp}.pdf`, 
      "raw"
    );
    if (!pdfUpload?.url) {
      throw new Error("PDF upload failed (missing URL)");
    }
    const pdfDownloadUrl = cloudinary.utils.private_download_url(pdfUpload.public_id, "pdf", {
      resource_type: "raw",
      type: "upload",
      secure: true,
    });

    let audioUrl = "";
    if (audioFile) {
      const arrayBuffer = await audioFile.arrayBuffer();
      const audioBuffer = Buffer.from(arrayBuffer);
      const audioUpload = await uploadToCloudinary(
        audioBuffer, 
        "prescriptions/audio", 
        `api-audio-${riskAssessmentId}-${timestamp}.webm`, 
        "video"
      );
      audioUrl = audioUpload.url;
    }

    // 4. Save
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

    return NextResponse.json({
      success: true,
      pdfUrl: pdfDownloadUrl || pdfUpload.url,
      audioUrl,
      recordId: record.id
    });

  } catch (error) {
    console.error("API Prescription Error:", error);
    return NextResponse.json({ 
      error: error instanceof Error ? error.message : "Internal Server Error" 
    }, { status: 500 });
  }
}
