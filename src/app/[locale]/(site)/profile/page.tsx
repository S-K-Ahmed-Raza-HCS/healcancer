import { auth } from "@/auth";
import { redirect } from "next/navigation";
import Image from "next/image";
import { LogOut, User, Mail, Shield } from "lucide-react";
import Link from "next/link";

export default async function ProfilePage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/sign-in");
  }

  const { user } = session;

  return (
    <main className="min-h-screen bg-gray-50 pt-32 pb-16 px-6 lg:px-8 font-sans">
      <div className="max-w-3xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">Your Profile</h1>
          <p className="text-gray-500 mt-2">Manage your account details and settings.</p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-8 sm:p-10 border-b border-gray-100 flex flex-col sm:flex-row items-center gap-6">
            <div className="relative w-24 h-24 rounded-full overflow-hidden bg-gray-100 border-4 border-white shadow-md flex-shrink-0">
              {user.image ? (
                <Image src={user.image} alt={user.name || "User"} fill className="object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-blue-50 text-blue-600">
                  <User className="w-10 h-10" />
                </div>
              )}
            </div>
            <div className="text-center sm:text-left">
              <h2 className="text-2xl font-bold text-gray-900">{user.name || "No Name"}</h2>
              <span className="inline-block mt-1 bg-blue-50 text-blue-700 text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full">
                {/* @ts-ignore */}
                {user.role || "USER"}
              </span>
            </div>
          </div>

          <div className="p-8 sm:p-10 space-y-6">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-500 flex-shrink-0">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900">Email Address</p>
                <p className="text-gray-500">{user.email}</p>
              </div>
            </div>

            {/* @ts-ignore */}
            {user.patientId && (
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-500 flex-shrink-0">
                  <Shield className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">Patient ID</p>
                  {/* @ts-ignore */}
                  <p className="text-gray-500 font-mono">{user.patientId}</p>
                </div>
              </div>
            )}
          </div>
          
          <div className="bg-gray-50 p-6 border-t border-gray-100 flex justify-end">
            {/* The sign out can be a client component or a server action. 
                NextAuth provides a /api/auth/signout endpoint by default */}
            <Link 
              href="/api/auth/signout"
              className="flex items-center gap-2 px-6 py-2.5 bg-white border border-gray-200 text-gray-700 hover:text-red-600 hover:bg-red-50 hover:border-red-200 rounded-lg font-medium transition-colors shadow-sm"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
