import { cookies } from "next/headers";

export async function getPatientDashboardData(userId: string, cookieHeader?: string) {
  const goApiUrl = process.env.NEXT_PUBLIC_GO_API_URL || "http://127.0.0.1:8080";
  let cookieVal = cookieHeader;
  if (!cookieVal) {
    try {
      const cookieStore = await cookies();
      cookieVal = cookieStore.toString();
    } catch {
      // not in request context
    }
  }

  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (cookieVal) {
    headers["Cookie"] = cookieVal;
  }

  const res = await fetch(`${goApiUrl}/api/patient/dashboard`, {
    headers,
    cache: "no-store",
  });

  if (!res.ok) {
    if (res.status === 404) {
      throw new Error("Patient not found");
    }
    throw new Error(`Failed to fetch patient dashboard: ${res.status}`);
  }

  const data = await res.json();
  return {
    name: data.name || "",
    patientId: data.patientId || "HCS-12345678",
    profileImage: data.profileImage || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(data.name || 'HCS')}`,
    location: data.location || "Not set",
    phone: data.phone || "No phone linked",
    nextAppointment: data.nextAppointment || null,
    nextMedicine: data.nextMedicine || null,
    urgentAlert: data.urgentAlert || null,
  };
}

