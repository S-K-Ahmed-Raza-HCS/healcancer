import React from 'react';
import { PatientSummaryCard } from './PatientSummaryCard';
import { PrimaryActionsGrid } from './PrimaryActionsGrid';
import { InsightsStrip } from './InsightsStrip';
import { auth } from "@/auth";
import { getPatientDashboardData } from "@/lib/data/patient-dashboard";
import { redirect } from 'next/navigation';

export async function DashboardContent() {
  const session = await auth();

  if (!session || session.user.role !== "PATIENT") {
    redirect("/patient/login");
  }

  try {
    const data = await getPatientDashboardData(session.user.id);

    return (
      <div className="space-y-10">
        <PatientSummaryCard data={data} />
        <PrimaryActionsGrid />
        <InsightsStrip data={data} />
      </div>
    );
  } catch (error) {
    console.error("[DASHBOARD_CONTENT_ERROR]", error);
    return (
        <div className="p-8 bg-red-50 text-red-600 rounded-3xl border border-red-100 text-center">
            <p className="font-bold">Unable to load dashboard data.</p>
            <p className="text-sm opacity-80">Please try refreshing the page or contact support if the problem persists.</p>
        </div>
    );
  }
}
