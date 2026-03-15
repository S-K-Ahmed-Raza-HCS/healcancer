import { SessionProvider } from "next-auth/react"
import { auth } from "@/auth"
import { redirect } from "next/navigation"

export default async function NurseLayout({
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
