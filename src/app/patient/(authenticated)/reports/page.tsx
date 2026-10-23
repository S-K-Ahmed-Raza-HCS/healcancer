import React from 'react';
import { cookies } from "next/headers";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { MedicalCalendar } from "@/components/patient/reports/MedicalCalendar";
import { ReportAnalysis } from "@/components/patient/reports/ReportAnalysis";
import { 
  FileText, 
  Plus, 
  Download,
  AlertCircle
} from "lucide-react";
import Link from 'next/link';
import { verifySessionToken } from "@/lib/session-token";

export default async function PatientReportsPage() {
  const session = await auth();
  const cookieStore = await cookies();
  const goSession = cookieStore.get("healcancer_session")?.value;

  let role = session?.user?.role;
  if (!role && goSession) {
    const verified = verifySessionToken(goSession);
    if (verified) role = verified.role;
  }

  if (!role || role !== "PATIENT") {
    redirect("/patient/login");
  }

  return (
    <div className="flex flex-col min-h-screen">
      {/* Sticky Header */}
      <div className="sticky top-0 bg-white/80 backdrop-blur-md z-30 px-8 py-4 border-b border-gray-100 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Medical Reports</h1>
          <p className="text-xs text-gray-500 font-medium">Timeline & Intelligent Insights</p>
        </div>
        <div className="flex items-center gap-3">
          <Link 
            href="/patient/profile"
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-100 rounded-xl text-sm font-bold text-gray-700 hover:bg-gray-50 transition-all shadow-sm"
          >
            <Plus size={16} className="text-teal-600" />
            Upload
          </Link>
          <button className="flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-xl text-sm font-bold hover:bg-teal-700 transition-all shadow-md shadow-teal-100">
            <Download size={16} />
            Export
          </button>
        </div>
      </div>

      <div className="p-8 space-y-8 max-w-[1600px] mx-auto w-full">
        {/* Full-width Calendar Section */}
        <section className="bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="flex items-center justify-between mb-8">
            <div className="space-y-1">
              <h2 className="text-xl font-bold text-gray-900">Medical Journey</h2>
              <p className="text-xs text-gray-500 font-medium">Visual timeline of your health records</p>
            </div>
          </div>
          <MedicalCalendar />
        </section>

        {/* Two-column Content Section */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
          {/* Left: Recent Documents (Aggregated) */}
          <div className="xl:col-span-4 space-y-6">
            <div className="flex items-center justify-between px-2">
              <h3 className="text-lg font-bold text-gray-900">Recent Records</h3>
              <Link href="#" className="text-xs font-bold text-teal-600 hover:underline">See All</Link>
            </div>
            
            <div className="space-y-4">
              {/* This will be dynamic based on current implementation, for now let's keep it simple */}
              <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-all group border-l-4 border-l-teal-500">
                <div className="flex items-start justify-between mb-4">
                  <div className="p-3 bg-teal-50 rounded-2xl group-hover:bg-teal-100 transition-colors">
                    <FileText className="text-teal-600" size={24} />
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-teal-600 bg-teal-50 px-2 py-1 rounded">Latest</span>
                </div>
                <h4 className="font-bold text-gray-900 mb-1">Prescription Report</h4>
                <p className="text-xs text-gray-400 font-medium">Automatic sync from Clinic</p>
                <div className="mt-6 pt-4 border-t border-gray-50 flex items-center justify-between text-xs font-bold">
                  <span className="text-gray-400">Mar 22, 2026</span>
                  <button className="text-teal-600 hover:underline">Download PDF</button>
                </div>
              </div>

              <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-all group">
                <div className="flex items-start justify-between mb-4">
                  <div className="p-3 bg-orange-50 rounded-2xl group-hover:bg-orange-100 transition-colors">
                    <AlertCircle className="text-orange-600" size={24} />
                  </div>
                </div>
                <h4 className="font-bold text-gray-900 mb-1">Risk Assessment</h4>
                <p className="text-xs text-gray-400 font-medium">Initial self-evaluation</p>
                <div className="mt-6 pt-4 border-t border-gray-50 flex items-center justify-between text-xs font-bold">
                  <span className="text-gray-400">Mar 15, 2026</span>
                  <button className="text-orange-600 hover:underline">View Result</button>
                </div>
              </div>
            </div>
          </div>

          {/* Right: AI Intelligence Section */}
          <div className="xl:col-span-8">
            <ReportAnalysis />
          </div>
        </div>
      </div>
    </div>
  );
}
