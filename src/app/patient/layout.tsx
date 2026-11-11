import type { Metadata } from "next"
import { SessionProvider } from "next-auth/react"
import { auth } from "@/auth"
import { Sidebar } from "@/components/patient/Sidebar"
import { Topbar } from "@/components/patient/Topbar"
import { NOINDEX_ROBOTS } from "@/lib/seo"

export const metadata: Metadata = {
  title: "Patient Portal | Heal Cancer Support",
  description: "Secure patient portal login and care dashboard for Heal Cancer Support.",
  robots: NOINDEX_ROBOTS,
}

export default async function PatientLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()

  return (
    <SessionProvider session={session}>
      {children}
    </SessionProvider>
  )
}
