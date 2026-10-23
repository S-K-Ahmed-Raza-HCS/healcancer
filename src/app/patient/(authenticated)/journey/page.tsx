import React, { Suspense } from "react";
import { headers, cookies } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/auth";

import JourneyDashboardClient from "@/components/patient/journey/JourneyDashboardClient";
import { DashboardSkeleton } from "@/components/patient/dashboard/DashboardSkeleton";
import { ShieldAlert } from "lucide-react";

import { verifySessionToken } from "@/lib/session-token";

export const metadata = {
  title: "Treatment Journey | Patient Portal",
  description: "Interactive timeline of your medical journey and recovery progress.",
};

async function getJourneyData() {
  const session = await auth();
  const cookieStore = await cookies();
  const goSession = cookieStore.get("healcancer_session")?.value;

  let role = session?.user?.role;
  if (!role && goSession) {
    const verified = verifySessionToken(goSession);
    if (verified) role = verified.role;
  }

  if (!role || role !== "PATIENT") {
    redirect("/patient/login");
  }

  const goApiUrl = process.env.NEXT_PUBLIC_GO_API_URL || "http://127.0.0.1:8080";

  try {
    const res = await fetch(`${goApiUrl}/api/patient/journey`, {
      method: "GET",
      headers: {
        Cookie: cookieStore.toString(),
      },
      cache: "no-store",
    });

    if (!res.ok) {
      console.error(`Status ${res.status}: Failed to fetch journey data from Go backend`);
      return { events: [], milestones: [] };
    }

    const data = await res.json();
    return {
      events: data.events || [],
      milestones: data.milestones || []
    };
  } catch (error) {
    console.error("[JOURNEY_FETCH_ERROR]", error);
    return { events: [], milestones: [] };
  }
}


async function AsyncJourneyDashboard() {
  const { events, milestones } = await getJourneyData();

  if (!events || events.length === 0) {
    return (
      <div className="max-w-4xl mx-auto flex flex-col items-center justify-center min-h-[50vh] bg-white rounded-3xl border border-slate-100 shadow-sm p-12 text-center">
        <div className="w-20 h-20 bg-blue-50/50 rounded-full flex items-center justify-center mb-6 border border-blue-100/50 shadow-sm shadow-blue-100/30">
          <ShieldAlert className="w-10 h-10 text-blue-400" />
        </div>
        <h2 className="text-2xl font-bold text-slate-800 mb-2 tracking-tight">Timeline Initialization</h2>
        <p className="text-slate-500 max-w-sm mx-auto leading-relaxed">
          Your treatment journey timeline will automatically generate once medical data, consultations, or assessment reports are added to your profile.
        </p>
      </div>
    );
  }

  return <JourneyDashboardClient initialEvents={events} initialMilestones={milestones} />;
}

export default function TreatmentJourneyPage() {
  return (
    <div className="p-4 md:p-8 min-h-screen bg-slate-50/50">
      {/* We use Suspense to show a skeleton layout while fetching data on the server */}
      <Suspense fallback={<DashboardSkeleton />}>
        <AsyncJourneyDashboard />
      </Suspense>
    </div>
  );
}
