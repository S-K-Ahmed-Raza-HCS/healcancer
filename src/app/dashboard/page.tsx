import prisma from "@/lib/prisma"; // Fixed import

export default async function DashboardPage() {
    // In a real app we would fetch counts here.
    // For now we will mock or just show static UI as DB connection is flaky.
    const userCount = 0; // await prisma.user.count();
    const recordCount = 0; // await prisma.dataRecord.count();

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Stats Card */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-slate-600 text-sm font-medium">Total Users</h3>
          <p className="text-3xl font-bold text-slate-900 mt-2">{userCount}</p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-slate-600 text-sm font-medium">Data Records</h3>
          <p className="text-3xl font-bold text-slate-900 mt-2">{recordCount}</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-slate-600 text-sm font-medium">Active Sessions</h3>
          <p className="text-3xl font-bold text-slate-900 mt-2">--</p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <h3 className="text-lg font-bold text-slate-900 mb-4">Recent Activity</h3>
        <p className="text-slate-500">No recent activity.</p>
      </div>
    </div>
  );
}
