import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { SignOutButton } from "./SignOutButton";
import { Fraunces, Manrope, JetBrains_Mono } from "next/font/google";
import "./dashboard.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
});

export default async function PatientCentricDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  // Basic auth check: Must be logged in and have PATIENT role
  if (!session || session.user.role !== "PATIENT") {
    redirect("/patient-centric/login");
  }

  return (
    <div className={`min-h-screen bg-slate-50 flex flex-col ${fraunces.variable} ${manrope.variable} ${jetbrainsMono.variable}`}>
      {/* Top Navigation Bar Skeleton */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-teal-600 rounded-lg flex items-center justify-center text-white font-bold" style={{ fontFamily: 'var(--font-fraunces)' }}>
                H
              </div>
              <span className="font-semibold text-xl tracking-tight text-teal-900" style={{ fontFamily: 'var(--font-fraunces)' }}>
                Heal Cancer Support
              </span>
            </div>
            
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-slate-600 font-sans">
                {session.user.name}
              </span>
              <SignOutButton />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full bg-[#FBF8F2] dashboard-wrapper">
        {children}
      </main>
    </div>
  );
}
