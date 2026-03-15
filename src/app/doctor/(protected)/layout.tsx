import { auth } from "@/auth"
import { redirect } from "next/navigation"

export default async function ProtectedDoctorLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()

  // 1. Check Session
  if (!session) {
    redirect("/staff/login")
  }

  // 2. Role Check
  // @ts-ignore
  if (session?.user?.role !== 'DOCTOR') {
      redirect("/")
  }

  // 3. Force password change if required
  // @ts-ignore
  if (session?.user?.mustChangePassword) {
      redirect("/auth/change-password")
  }

  return <>{children}</>

}
