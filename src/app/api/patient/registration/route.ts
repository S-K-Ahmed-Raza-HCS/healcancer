import { NextResponse } from "next/server";
import { patientRegisterSchema } from "@/lib/validations/patientAuth";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { generatePatientId } from "@/lib/patient";
import { sendWelcomeEmail } from "@/lib/email";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const data = patientRegisterSchema.parse(body);

    if (data.email) {
      const existingEmail = await prisma.patient.findUnique({
        where: { email: data.email },
      });
      if (existingEmail) {
        return NextResponse.json({ error: "Email is already registered" }, { status: 400 });
      }
    }

    if (data.phone) {
      const existingPhone = await prisma.patient.findFirst({
        where: { phone: data.phone },
      });
      if (existingPhone) {
        return NextResponse.json({ error: "Phone number is already registered" }, { status: 400 });
      }
    }

    const hashedPassword = await bcrypt.hash(data.password, 12);
    
    // Ensure uniqueness for generated ID (extremely rare clash given domain, but safe)
    let finalPatientId = await generatePatientId();
    let isUnique = false;
    
    while (!isUnique) {
      const existingId = await prisma.patient.findUnique({ where: { patientId: finalPatientId }});
      if (!existingId) {
        isUnique = true;
      } else {
        finalPatientId = await generatePatientId();
      }
    }

    const patient = await prisma.patient.create({
      data: {
        name: data.fullName,
        email: data.email,
        phone: data.phone,
        password: hashedPassword,
        patientId: finalPatientId,
        relation: "patient"
      },
    });

    // Send the welcome email asynchronously if email was provided
    if (data.email) {
      sendWelcomeEmail(data.email, data.fullName, finalPatientId);
    }

    return NextResponse.json(
      { 
        message: "Registration successful", 
        patientId: finalPatientId 
      },
      { status: 201 }
    );
  } catch (error: any) {
    if (error.name === "ZodError") {
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 });
    }
    console.error("[REGISTER_ERROR]", error);
    return NextResponse.json({ error: "An unexpected error occurred" }, { status: 500 });
  }
}
