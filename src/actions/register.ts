
"use server";

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { signIn } from "@/auth";
import { sendWelcomeEmail } from "@/lib/email";

const prisma = new PrismaClient();

export async function registerUser(formData: FormData) {
    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const phone = formData.get("phone") as string;
    const relation = formData.get("relation") as string;
    const password = formData.get("password") as string;

    if ((!email && !phone) || !password || !name) {
        return { error: "Missing required fields" };
    }

    // Check if user exists
    if (email) {
        const existingEmail = await prisma.patient.findUnique({
            where: { email },
        });
        if (existingEmail) return { error: "User already exists with this email" };
    }

    if (phone) {
        const existingPhone = await prisma.patient.findFirst({
            where: { phone },
        });
        if (existingPhone) return { error: "User already exists with this phone number" };
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const { generatePatientId } = await import("@/lib/patient");
    const patientId = await generatePatientId();

    try {
        const user = await (prisma.patient as any).create({
            data: {
                name,
                patientId,
                email,
                phone,
                relation,
                password: hashedPassword,
            } as any,
        });

        // Attempt to sign in automatically? 
        // Usually we might redirect to sign in or just return success.
        // NextAuth `signIn` is server-side, can we use it here?
        // Yes, but `redirect` only works if `redirect: true`.

        // Send welcome email asynchronously if email was provided
        if (email) {
            sendWelcomeEmail(email, name, patientId);
        }

        return { success: true };
    } catch (error) {
        console.error("Registration error:", error);
        return { error: "Failed to create user" };
    }
}
