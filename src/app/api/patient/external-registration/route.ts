import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { generatePatientId } from "@/lib/patient";
import { randomInt } from "crypto";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, phone } = body;

    if (!name || !phone) {
      return NextResponse.json({ error: "Missing name or phone number" }, { status: 400 });
    }

    const formattedPhone = phone.trim();

    // Check if patient with this phone number already exists
    const existingPatient = await (prisma.patient as any).findFirst({
      where: { phone: formattedPhone }
    });

    // 4-digit OTP: between 1000 and 9999
    const otp = randomInt(1000, 10000).toString();
    const otpExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes validity

    if (existingPatient) {
      // Update OTP for existing patient (allows instant login/re-login flow)
      await (prisma.patient as any).update({
        where: { id: existingPatient.id },
        data: {
          otpCode: otp,
          otpExpires
        }
      });

      return NextResponse.json({
        success: true,
        message: "Existing patient updated with new OTP",
        patientId: existingPatient.patientId,
        otp
      }, { status: 200 });
    }

    // Generate unique Patient ID
    let finalPatientId = await generatePatientId();
    let isUnique = false;
    while (!isUnique) {
      const existingId = await (prisma.patient as any).findUnique({ where: { patientId: finalPatientId }});
      if (!existingId) {
        isUnique = true;
      } else {
        finalPatientId = await generatePatientId();
      }
    }

    // Generate a secure random temp password since password is required in the DB schema
    const randomPassword = randomInt(100000, 1000000).toString() + Math.random().toString(36).substring(2);
    const hashedPassword = await bcrypt.hash(randomPassword, 12);

    const newPatient = await (prisma.patient as any).create({
      data: {
        name,
        phone: formattedPhone,
        password: hashedPassword,
        patientId: finalPatientId,
        otpCode: otp,
        otpExpires,
        relation: "patient"
      }
    });

    return NextResponse.json({
      success: true,
      message: "Patient registered successfully",
      patientId: finalPatientId,
      otp
    }, { status: 201 });

  } catch (error) {
    console.error("[EXTERNAL_REGISTRATION_ERROR]", error);
    return NextResponse.json({ error: "An unexpected error occurred" }, { status: 500 });
  }
}
