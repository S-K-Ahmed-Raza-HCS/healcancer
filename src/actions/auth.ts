'use server';

import { signOut } from "@/auth";

export async function logout(redirectTo: string = "/staff/login") {
  await signOut({ redirectTo });
}

import prisma from "@/lib/prisma";

export async function getUserRole(email: string) {
    const user = await prisma.user.findUnique({
        where: { email },
        select: { role: true }
    });
    return user?.role || null;
}

