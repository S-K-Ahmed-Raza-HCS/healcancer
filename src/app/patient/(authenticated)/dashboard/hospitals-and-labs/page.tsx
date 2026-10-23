import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { MapsPageContainer } from "@/components/patient/maps/MapsPageContainer";
import { DashboardSkeleton } from "@/components/patient/dashboard/DashboardSkeleton";

import { cookies } from "next/headers";
import { verifySessionToken } from "@/lib/session-token";

export const metadata = {
  title: "Nearby Hospitals & Labs | Heal Cancer",
  description: "Find nearby hospitals and laboratories based on your location.",
};

export default async function HospitalsAndLabsPage() {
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


  // Prefer a browser key for the Maps JS script; fall back to server key if needed.
  // Note: server-to-server Places calls should use `GOOGLE_MAPS_SERVER_API_KEY` in the API route.
  const googleMapsApiKey =
    process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ||
    process.env.GEMINI_API_KEY ||
    "";

  return (
    <div className="p-4 sm:p-8 max-w-[1600px] mx-auto w-full h-[calc(100vh-4rem)] lg:h-[calc(100vh-2rem)] flex flex-col animate-in fade-in duration-1000">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Nearby Hospitals & Labs</h1>
        <p className="text-gray-500">Find and locate medical facilities near your current location.</p>
      </div>
      <div className="flex-1 min-h-0 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <Suspense fallback={<DashboardSkeleton />}>
          <MapsPageContainer apiKey={googleMapsApiKey} />
        </Suspense>
      </div>
    </div>
  );
}
