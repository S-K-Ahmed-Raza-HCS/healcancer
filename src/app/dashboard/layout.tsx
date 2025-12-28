import { UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { LayoutDashboard, Users, Database, Lock, FileText, CheckSquare } from "lucide-react";
import { getRole } from "@/lib/auth"; // We will need to ensure this is server-compatible or use API check
import { currentUser } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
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
                role: "pending"
            }
        });
    } catch(e) {
        // Handle race condition or error
    }
  }

  const role = dbUser?.role || "pending";
  const isApproved = role === "admin" || role === "superadmin";

  if (!isApproved) {
    return (
        <div className="flex flex-col items-center justify-center h-screen bg-gray-50">
            <div className="bg-white p-8 rounded-xl shadow-md text-center max-w-md">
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
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-md">
        <div className="p-6 border-b">
          <h1 className="text-2xl font-bold text-blue-600">Admin</h1>
        </div>
        <nav className="p-4 space-y-2">
          <Link
            href="/dashboard"
            className="flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-blue-50 hover:text-blue-600 rounded-lg transition"
          >
            <LayoutDashboard size={20} />
            <span>Dashboard</span>
          </Link>
          
          {/* Only Superadmin sees Users */}
          {role === 'superadmin' && (
              <Link
                href="/dashboard/users"
                className="flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-blue-50 hover:text-blue-600 rounded-lg transition"
              >
                <Users size={20} />
                <span>Users</span>
              </Link>
          )}

          <Link
            href="/dashboard/data"
            className="flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-blue-50 hover:text-blue-600 rounded-lg transition"
          >
            <Database size={20} />
            <span>Records</span>
          </Link>

          <Link
            href="/dashboard/blogs"
            className="flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-blue-50 hover:text-blue-600 rounded-lg transition"
          >
            <FileText size={20} />
            <span>Blogs</span>
          </Link>

          {role === 'superadmin' && (
              <Link
                href="/dashboard/blogs/approvals"
                className="flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-blue-50 hover:text-blue-600 rounded-lg transition"
              >
                <CheckSquare size={20} />
                <span>Approvals</span>
              </Link>
          )}
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header */}
        <header className="flex items-center justify-between px-6 py-4 bg-white shadow-sm">
          <h2 className="text-xl font-semibold text-gray-800">Overview</h2>
          <div className="flex items-center space-x-4">
             <span className="text-sm font-medium text-gray-500 capitalize">Role: {role}</span>
             <UserButton afterSignOutUrl="/" />
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto p-6">
            {children}
        </main>
      </div>
    </div>
  );
}
