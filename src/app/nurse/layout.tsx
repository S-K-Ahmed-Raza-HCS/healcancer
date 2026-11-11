import type { Metadata } from "next"
import { cookies } from "next/headers"
import { auth } from "@/auth"
import { redirect } from "next/navigation"
import { verifySessionToken } from "@/lib/session-token"
import { NOINDEX_ROBOTS } from "@/lib/seo"

export const metadata: Metadata = {
  title: "Nurse Portal | Heal Cancer Support",
  robots: NOINDEX_ROBOTS,
}

export default async function NurseLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()
  const cookieStore = await cookies()
  const goSession = cookieStore.get("healcancer_session")?.value

  let role: string | null = session?.user?.role || null
  let mustChangePassword = Boolean(session?.user?.mustChangePassword)

  // Verify Go backend JWT session cookie cryptographically if NextAuth session is absent
  if (!role && goSession) {
    const verified = verifySessionToken(goSession)
    if (verified) {
      role = verified.role
      mustChangePassword = Boolean(verified.mustChangePassword)
    }
  }

  // 1. Enforce Authentication
  if (!role) {
    redirect("/staff/login")
  }

  // 2. Role Check (NURSE, ADMIN, or SUPERADMIN)
  if (role !== "NURSE" && role !== "ADMIN" && role !== "SUPERADMIN") {
    redirect("/")
  }

  // 3. Force password change if required
  if (mustChangePassword) {
    redirect("/auth/change-password")
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {children}
    </div>
  )
}

