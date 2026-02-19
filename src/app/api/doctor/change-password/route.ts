import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/auth";
import * as argon2 from "argon2";

export async function POST(req: NextRequest) {
    const session = await auth();
    // @ts-ignore
    if (!session || session.user.role !== 'DOCTOR') {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        console.log("Password change request for user:", session?.user?.email);
        const { newPassword, confirmPassword } = await req.json();

        if (!newPassword || !confirmPassword) {
            return NextResponse.json({ error: "All fields are required" }, { status: 400 });
        }

        if (newPassword !== confirmPassword) {
            return NextResponse.json({ error: "Passwords do not match" }, { status: 400 });
        }

        if (newPassword.length < 6) {
            return NextResponse.json({ error: "Password must be at least 6 characters" }, { status: 400 });
        }

        const hashedPassword = await argon2.hash(newPassword);

        // Update password and reset mustChangePassword flag
        await prisma.doctor.update({
            where: { id: session?.user?.id },
            data: {
                password: hashedPassword,
                mustChangePassword: false
            }
        });

        return NextResponse.json({ message: "Password updated successfully" });

    } catch (e) {
        console.error(e);
        return NextResponse.json({ error: "Failed to update password" }, { status: 500 });
    }
}
