import { cookies } from "next/headers";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { ProfileForm } from "@/components/patient/profile/ProfileForm";
import { verifySessionToken } from "@/lib/session-token";

export default async function PatientProfilePage() {
  const session = await auth();
  const cookieStore = await cookies();
  const goSession = cookieStore.get("healcancer_session")?.value;

  let role = session?.user?.role;
  let userId = session?.user?.id;

  if (!role && goSession) {
    const verified = verifySessionToken(goSession);
    if (verified) {
      role = verified.role;
      userId = verified.sub;
    }
  }

  if (!role || role !== "PATIENT" || !userId) {
    redirect("/patient/login");
  }

  const goApiUrl = process.env.NEXT_PUBLIC_GO_API_URL || "http://127.0.0.1:8080";
  let patient: any = null;
  try {
    const res = await fetch(`${goApiUrl}/api/patient/profile`, {
      headers: {
        Cookie: cookieStore.toString(),
      },
      cache: "no-store",
    });

    if (res.ok) {
      patient = await res.json();
    }
  } catch (err) {
    console.error("[PROFILE_PAGE_FETCH_ERROR]", err);
  }

  if (!patient) {
    redirect("/patient/login");
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 px-8 py-4">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Access Your Patient Portal</h1>
        <p className="text-gray-500">Manage your personal information, medical history, and health preferences.</p>
      </div>
      
      <ProfileForm initialData={patient} />
    </div>
  );
}

