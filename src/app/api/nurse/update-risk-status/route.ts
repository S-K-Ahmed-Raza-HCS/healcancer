import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/auth";

export async function PATCH(request: Request) {
  const session = await auth();

  if (!session || session.user.role !== "NURSE") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { riskId, status } = await request.json();

    if (!riskId || typeof status !== "number") {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const updatedRecord = await prisma.riskAssessment.update({
      where: { id: riskId },
      data: { status },
    });

    return NextResponse.json(updatedRecord);
  } catch (error) {
    console.error("Failed to update status:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
