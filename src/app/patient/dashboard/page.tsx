import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { DashboardCards } from "@/components/patient/DashboardCards";
import { TodayDashboardPanel } from "@/components/patient/TodayDashboardPanel";
import { Milestone, FileText, ArrowRight, Activity, Calendar } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export default async function PatientDashboardPage() {
  const session = await auth();

  if (!session || session.user.role !== "PATIENT") {
    redirect("/patient/login");
  }

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Hero Section */}
      <header className="relative p-10 rounded-[3rem] bg-gradient-to-br from-teal-600 to-blue-700 text-white overflow-hidden shadow-2xl">
        <div className="relative z-10 max-w-2xl">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">
            How are you feeling today, <span className="text-teal-200">{session.user.name?.split(' ')[0]}</span>?
          </h1>
          <p className="text-teal-100/90 text-lg leading-relaxed mb-6">
            Welcome back to your personalized care portal. Here you can track your journey, manage medications, and coordinate with your care team.
          </p>
          <div className="flex flex-wrap gap-4">
            <button className="bg-white text-teal-700 px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-teal-50 transition-all shadow-lg hover:shadow-teal-900/20">
              <Activity size={20} />
              Log Current Symptoms
            </button>
            <Link href="/patient/journey" className="bg-teal-500/30 backdrop-blur-md text-white border border-white/20 px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-teal-500/40 transition-all">
              View Analytics
              <ArrowRight size={20} />
            </Link>
          </div>
        </div>

        {/* Abstract Background Shapes */}
        <div className="absolute -top-20 -right-20 w-80 h-80 bg-white/10 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-blue-400/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2"></div>
      </header>

      {/* Today Intelligence Panel */}
      <TodayDashboardPanel />

      {/* Primary Insights Grid */}
      <section>
        <div className="flex items-center justify-between mb-8 px-2">
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
            <div className="h-2 w-8 bg-teal-500 rounded-full"></div>
            Key Insights
          </h2>
          <span className="text-sm font-bold text-teal-600 bg-teal-50 px-4 py-2 rounded-full">Updated 5m ago</span>
        </div>
        <DashboardCards />
      </section>

      {/* Secondary Sections Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        
        {/* My Journey Timeline Summary */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-xl font-bold text-gray-900 flex items-center gap-3">
              <Milestone className="text-blue-600" size={24} />
              Treatment Journey
            </h3>
            <Link href="/patient/journey" className="text-sm font-bold text-blue-600 hover:underline flex items-center gap-1">
              Full Timeline
              <ArrowRight size={14} />
            </Link>
          </div>
          
          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 relative overflow-hidden">
            <div className="space-y-8 relative z-10">
              {[
                { date: 'Today', title: 'Start of Chemotherapy Cycle 4', status: 'current', icon: <Activity className="text-teal-600" /> },
                { date: 'March 15', title: 'Risk Assessment Completed', status: 'completed', icon: <FileText className="text-blue-600" /> },
                { date: 'March 10', title: 'Consultation with Dr. Sharma', status: 'completed', icon: <Calendar className="text-emerald-600" /> },
              ].map((step, idx) => (
                <div key={idx} className="flex gap-6 relative">
                  {idx !== 2 && <div className="absolute left-6 top-10 bottom-[-20px] w-0.5 bg-gray-100"></div>}
                  <div className={cn(
                    "h-12 w-12 rounded-2xl flex items-center justify-center shrink-0 shadow-sm border",
                    step.status === 'current' ? "bg-teal-50 border-teal-100" : "bg-gray-50 border-gray-100"
                  )}>
                    {step.icon}
                  </div>
                  <div className="pt-1">
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">{step.date}</p>
                    <h4 className="font-bold text-gray-900 text-lg">{step.title}</h4>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Links / Recent Reports */}
        <div className="space-y-6">
          <h3 className="text-xl font-bold text-gray-900 flex items-center gap-3 px-2">
            <FileText className="text-purple-600" size={24} />
            Recent Reports
          </h3>
          <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-gray-100 space-y-4">
            {[
              { title: 'Blood Work Result', date: 'March 14, 2024', size: '1.2 MB' },
              { title: 'CT Scan Analysis', date: 'March 08, 2024', size: '4.5 MB' },
              { title: 'Pathology Report', date: 'March 02, 2024', size: '2.1 MB' },
            ].map((report, idx) => (
              <div key={idx} className="group p-4 rounded-2xl border border-gray-50 hover:border-teal-100 hover:bg-teal-50/30 transition-all flex items-center justify-between cursor-pointer">
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400 group-hover:bg-white group-hover:text-teal-600 transition-colors">
                    <FileText size={20} />
                  </div>
                  <div>
                    <h5 className="font-bold text-gray-900 text-sm">{report.title}</h5>
                    <p className="text-[10px] font-medium text-gray-400">{report.date} • {report.size}</p>
                  </div>
                </div>
                <ArrowRight size={16} className="text-gray-300 group-hover:text-teal-600 group-hover:translate-x-1 transition-all" />
              </div>
            ))}
            <button className="w-full py-4 text-sm font-bold text-gray-500 hover:text-teal-600 transition-colors">
              View All Documents
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
