import { NextResponse } from "next/server";
import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { patientProfileSchema } from "@/lib/validations/patient-profile";

export async function GET() {
  const session = await auth();
  if (!session || session.user?.role !== "PATIENT") {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  try {
    const patient = await prisma.patient.findUnique({
      where: { id: session.user.id },
      select: {
          id: true,
          patientId: true,
          name: true,
          email: true,
          phoneNumber: true,
          gender: true,
          dateOfBirth: true,
          bloodGroup: true,
          address: true,
          existingConditions: true,
          allergies: true,
          familyHistory: true,
          currentMedications: true,
          pastSurgeries: true,
          lifestyle: true,
          emergencyContact: true,
          profileImageUrl: true,
          updatedAt: true,
      } as any
    });

    if (!patient) {
      return new NextResponse("Patient not found", { status: 404 });
    }

    return NextResponse.json(patient);
  } catch (error) {
    console.error("[PATIENT_PROFILE_GET]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session || session.user?.role !== "PATIENT") {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  try {
    const body = await req.json();
    const validatedData = patientProfileSchema.parse(body);

    const updatedPatient = await (prisma.patient as any).update({
      where: { id: session.user.id },
      data: {
        name: validatedData.fullName,
        phoneNumber: validatedData.phoneNumber,
        gender: validatedData.gender,
        dateOfBirth: validatedData.dateOfBirth ? new Date(validatedData.dateOfBirth) : null,
        bloodGroup: validatedData.bloodGroup,
        address: validatedData.address || {},
        existingConditions: validatedData.medical?.existingConditions || [],
        allergies: validatedData.medical?.allergies || [],
        familyHistory: validatedData.medical?.familyHistory || "",
        currentMedications: validatedData.medical?.currentMedications || [],
        pastSurgeries: validatedData.medical?.pastSurgeries || [],
        lifestyle: validatedData.lifestyle || {},
        emergencyContact: validatedData.emergencyContact || {},
        profileImageUrl: validatedData.profileImageUrl,
      },
    });

    return NextResponse.json(updatedPatient);
  } catch (error) {
    console.error("[PATIENT_PROFILE_POST]", error);
    return new NextResponse("Invalid request", { status: 400 });
  }
}
