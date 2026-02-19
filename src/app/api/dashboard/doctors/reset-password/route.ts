import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { currentUser } from "@clerk/nextjs/server";
import * as argon2 from "argon2";

async function checkPermission() {
    const user = await currentUser();
    if (!user) return false;
    const dbUser = await prisma.user.findUnique({ where: { clerkId: user.id } });
    return dbUser?.role === "superadmin" || dbUser?.role === "admin";
}

export async function POST(req: NextRequest) {
    if (!await checkPermission()) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    try {
        const { doctorId } = await req.json();

        if (!doctorId) {
            return NextResponse.json({ error: "Doctor ID is required" }, { status: 400 });
        }

        const tempPassword = Math.random().toString(36).slice(-8);
        const hashedPassword = await argon2.hash(tempPassword);

        await prisma.doctor.update({
            where: { id: doctorId },
            data: {
                password: hashedPassword,
                mustChangePassword: true
            }
        });

        return NextResponse.json({
            message: "Password reset successfully",
            tempPassword
        });

    } catch (e) {
        console.error(e);
        return NextResponse.json({ error: "Failed to reset password" }, { status: 500 });
    }
}
