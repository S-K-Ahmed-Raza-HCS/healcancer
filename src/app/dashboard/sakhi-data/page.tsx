import prisma from "@/lib/prisma";
import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import SakhiService, { SakhiUser, SakhiCalculatorData } from "@/lib/services/sakhiService";
import SakhiDataClient from "@/components/dashboard/SakhiDataClient";

export const dynamic = "force-dynamic";

export default async function SakhiDataPage() {
  // 1. Verify Superadmin authorization
  const user = await currentUser();
  const dbUser = await prisma.user.findUnique({ where: { clerkId: user?.id } });

  if (dbUser?.role !== "SUPERADMIN") {
    redirect("/dashboard");
  }

  // 2. Fetch data directly via SakhiService
  let initialData: { users: SakhiUser[]; calculatorData: SakhiCalculatorData[] } = { 
    users: [], 
    calculatorData: [] 
  };
  let errorMsg = null;

  try {
    const response = await SakhiService.fetchDashboardData();
    if (response && response.data) {
      initialData = response.data;
    }
  } catch (error: any) {
    console.error("[SAKHI_DATA_PAGE_FETCH_ERROR]", error);
    errorMsg = error.message || "Failed to fetch data from Sakhi Care API";
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Sakhi Care API Integration</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Backend-to-backend data proxy retrieving registration and calculator submissions
          </p>
        </div>
      </div>

      {errorMsg && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl text-sm">
          <p className="font-semibold">API Sync Issue</p>
          <p className="mt-1 opacity-90">{errorMsg}</p>
        </div>
      )}

      <SakhiDataClient initialData={initialData} />
    </div>
  );
}
