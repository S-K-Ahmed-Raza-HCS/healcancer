import { cookies } from "next/headers";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { PatientLayoutWrapper } from "@/components/patient/PatientLayoutWrapper";
import { verifySessionToken } from "@/lib/session-token";

export default async function PatientAuthenticatedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  const cookieStore = await cookies();
  const goSession = cookieStore.get("healcancer_session")?.value;

  let role: string | null = session?.user?.role || null;

  if (!role && goSession) {
    const verified = verifySessionToken(goSession);
    if (verified) {
      role = verified.role;
    }
  }

  if (!role) {
    redirect("/patient/login");
  }

  if (role !== "PATIENT") {
    redirect("/");
  }

  return (
    <PatientLayoutWrapper>
      {children}
    </PatientLayoutWrapper>
  );
}

