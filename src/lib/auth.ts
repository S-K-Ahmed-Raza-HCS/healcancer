import { auth, currentUser } from "@clerk/nextjs/server";
import prisma from "./prisma";

export async function getRole() {
    const { userId } = await auth();

    if (!userId) {
        return null;
    }

    // Check DB for role
    // We prioritize DB role over Clerk metadata for this specific requirement
    // to ensure superadmin has tight control without needing Clerk dashboard.
    try {
        const user = await prisma.user.findUnique({
            where: { clerkId: userId },
            select: { role: true },
        });
        return user?.role || "PENDING";
    } catch (e) {
        // If DB fails, fallback to safe default
        return "PENDING";
    }
}

export async function isSuperAdmin() {
    const role = await getRole();
    return role === "SUPERADMIN";
}

export async function isAdmin() {
    const role = await getRole();
    return role === "ADMIN" || role === "SUPERADMIN";
}
