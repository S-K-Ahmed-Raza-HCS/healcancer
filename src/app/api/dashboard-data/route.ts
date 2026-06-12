import DashboardDataController from "@/lib/controllers/dashboardDataController";

// Force dynamic execution so authorization check always processes dynamically in runtime
export const dynamic = "force-dynamic";

export async function GET() {
  return DashboardDataController.getDashboardData();
}
