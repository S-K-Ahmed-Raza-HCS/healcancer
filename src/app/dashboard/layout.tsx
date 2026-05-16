import { UserButton } from "@clerk/nextjs";
import { Lock } from "lucide-react";
import { currentUser, auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session.userId) {
    redirect('/admin/sign-in');
  }

  const user = await currentUser();
  const dbUser = await prisma.user.findUnique({ where: { clerkId: user?.id } });
  
  // Sync if not exists (Basic self-registration as pending)
  if (user && !dbUser) {
    try {
        await prisma.user.create({
            data: {
                clerkId: user.id,
                email: user.emailAddresses[0].emailAddress,
                firstName: user.firstName,
                lastName: user.lastName,
                imageUrl: user.imageUrl,
                role: "PENDING"
            }
        });
    } catch(e) {
        // Handle race condition or error
    }
  }

  const role = dbUser?.role || "PENDING";
  const isApproved = role === "ADMIN" || role === "SUPERADMIN";

  if (!isApproved) {
    return (
        <div className="flex flex-col items-center justify-center h-screen bg-gray-50">
            <div className="bg-white p-8 rounded-xl shadow-md text-center max-w-md mx-4">
                <Lock className="w-16 h-16 text-red-500 mx-auto mb-4" />
                <h1 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h1>
                <p className="text-gray-600 mb-6">
                    Your account is pending approval. You must be an Admin or Superadmin to access this dashboard.
                </p>
                <div className="flex justify-center">
                    <UserButton afterSignOutUrl="/" />
                </div>
            </div>
        </div>
    )
  }

  return (
    <DashboardShell role={role}>
        {children}
    </DashboardShell>
  );
}
