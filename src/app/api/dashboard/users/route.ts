import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { currentUser } from "@clerk/nextjs/server";
import argon2 from "argon2";
import { z } from "zod";

const userSchema = z.object({
    firstName: z.string().min(2),
    lastName: z.string().min(2),
    email: z.string().email(),
    password: z.string().min(6),
    role: z.enum(["DOCTOR", "NURSE", "LAB_OWNER"]),
    qualification: z.string().optional(),
    experience: z.number().optional()
});

async function checkPermission() {
    const user = await currentUser();
    if (!user) return false;
    const dbUser = await prisma.user.findUnique({ where: { clerkId: user.id } });
    return dbUser?.role === "SUPERADMIN" || dbUser?.role === "ADMIN";
}

export async function POST(req: NextRequest) {
    if (!await checkPermission()) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    try {
        const body = await req.json();
        const validation = userSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json({ error: validation.error.format() }, { status: 400 });
        }

        const data = validation.data;
        const hashedPassword = await argon2.hash(data.password);

        const newUser = await prisma.user.create({
            data: {
                firstName: data.firstName,
                lastName: data.lastName,
                email: data.email,
                password: hashedPassword,
                // @ts-ignore
                role: data.role,
                qualification: data.qualification,
                experience: data.experience,
                mustChangePassword: true
            }
        });

        return NextResponse.json({
            message: "Staff user created successfully",
            user: {
                id: newUser.id,
                email: newUser.email,
                role: newUser.role
            }
        });

    } catch (e) {
        console.error(e);
        return NextResponse.json({ error: "Failed to create user. Email might exist." }, { status: 500 });
    }
}
