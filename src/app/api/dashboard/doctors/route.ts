import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { currentUser } from "@clerk/nextjs/server";
import * as argon2 from "argon2";

// Helper to check Super Admin permission
async function checkPermission() {
    const user = await currentUser();
    if (!user) return false;

    // Check DB role or metadata
    const dbUser = await prisma.user.findUnique({ where: { clerkId: user.id } });
    return dbUser?.role === "SUPERADMIN" || dbUser?.role === "ADMIN";
}

// GET: List all doctors
export async function GET(req: NextRequest) {
    if (!await checkPermission()) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    try {
        const doctors = await prisma.user.findMany({
            where: {
                role: "DOCTOR"
            },
            select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                qualification: true,
                experience: true,
                role: true,
                createdAt: true,
                mustChangePassword: true,
            },
            orderBy: { createdAt: 'desc' }
        });
        
        // Map to expected frontend format (name = firstName + lastName)
        const mappedDoctors = doctors.map(d => ({
            ...d,
            name: `${d.firstName || ''} ${d.lastName || ''}`.trim()
        }));

        return NextResponse.json(mappedDoctors);
    } catch (e) {
        return NextResponse.json({ error: "Failed to fetch doctors" }, { status: 500 });
    }
}

// POST: Create a new doctor
export async function POST(req: NextRequest) {
    if (!await checkPermission()) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    try {
        const body = await req.json();
        const { name, email, qualification, experience, role } = body;

        // Validation
        if (!name || !email || !qualification || !experience) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        // Generate temporary password (random string)
        const tempPassword = Math.random().toString(36).slice(-8);
        const hashedPassword = await argon2.hash(tempPassword);

        // Split name into firstName and lastName
        const nameParts = name.split(' ');
        const firstName = nameParts[0];
        const lastName = nameParts.slice(1).join(' ');

        const newDoctor = await prisma.user.create({
            data: {
                firstName,
                lastName,
                email,
                qualification,
                experience: Number(experience),
                role: "DOCTOR",
                password: hashedPassword,
                mustChangePassword: true
            }
        });

        return NextResponse.json({
            message: "Doctor created successfully",
            doctor: newDoctor,
            tempPassword // Return temp password ONCE
        });

    } catch (e) {
        console.error(e);
        return NextResponse.json({ error: "Failed to create doctor (Email might be duplicate)" }, { status: 500 });
    }
}
