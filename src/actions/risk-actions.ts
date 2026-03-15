"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function updateRiskAssessmentStatus(id: string, status: number) {
  try {
    await prisma.riskAssessment.update({
      where: { id },
      data: { status },
    });
    revalidatePath("/nurse/dashboard");
    return { success: true };
  } catch (error) {
    console.error("Failed to update risk assessment status:", error);
    return { success: false, error: "Failed to update status" };
  }
}

