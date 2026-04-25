import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/auth";

export async function GET() {
  const session = await auth();

  if (!session || session.user.role !== "NURSE") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const assessments = await prisma.riskAssessment.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });

    // Priority Mapping (legacy buckets are normalized to HIGH priority)
    const priorityMap: Record<string, number> = {
      HIGH: 1,
      URGENT: 1,
      DANGEROUS: 1,
      MEDIUM: 2,
      LOW: 3,
    };

    // Group and sort
    const sortedAssessments = assessments.sort((a, b) => {
      const pA = priorityMap[a.bucket] || 5;
      const pB = priorityMap[b.bucket] || 5;
      if (pA !== pB) return pA - pB;
      return b.createdAt.getTime() - a.createdAt.getTime();
    });

    return NextResponse.json(sortedAssessments);
  } catch (error) {
    console.error("Failed to fetch risk assessments:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
