import { SessionProvider } from "next-auth/react"
import { auth } from "@/auth"
import { Sidebar } from "@/components/patient/Sidebar"
import { Topbar } from "@/components/patient/Topbar"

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
