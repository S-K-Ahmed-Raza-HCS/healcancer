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
    redirect("/doctor/login")
  }

  // 2. Role Check
  // @ts-ignore
  if (session?.user?.role !== 'DOCTOR') {
      redirect("/")
  }

  return <>{children}</>
}
