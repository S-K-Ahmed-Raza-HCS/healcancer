import type { Metadata } from "next"
import { SessionProvider } from "next-auth/react"
import { auth } from "@/auth"
import { NOINDEX_ROBOTS } from "@/lib/seo"

export const metadata: Metadata = {
  title: "Doctor Portal | Heal Cancer Support",
  robots: NOINDEX_ROBOTS,
}

export default async function DoctorLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()
  
  return (

    <SessionProvider session={session}>
        <div className="min-h-screen bg-slate-50">
            {children}
        </div>
    </SessionProvider>
  )
}
