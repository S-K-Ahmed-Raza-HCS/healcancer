import { auth } from "@/auth";
import { NextResponse } from "next/server";
import { getPatientDashboardData } from "@/lib/data/patient-dashboard";

export async function GET() {
  try {
    const session = await auth();

    if (!session || session.user.role !== "PATIENT") {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const data = await getPatientDashboardData(session.user.id);

    return NextResponse.json(data);
  } catch (error: any) {
    if (error.message === "Patient not found") {
      return new NextResponse("Patient not found", { status: 404 });
    }
    console.error("[DASHBOARD_API_ERROR]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
