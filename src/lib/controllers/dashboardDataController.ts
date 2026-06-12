import { NextResponse } from "next/server";
import { isSuperAdmin } from "@/lib/auth";
import SakhiService from "@/lib/services/sakhiService";

class DashboardDataController {
  /**
   * Handles GET requests to /api/dashboard-data
   */
  public static async getDashboardData() {
    try {
      // 1. Enforce superadmin authorization
      const authenticated = await isSuperAdmin();
      if (!authenticated) {
        return new NextResponse("Unauthorized", { status: 401 });
      }

      // 2. Fetch and return data via SakhiService proxy logic
      const result = await SakhiService.fetchDashboardData();
      return NextResponse.json(result);
    } catch (error: any) {
      console.error("[DASHBOARD_DATA_CONTROLLER_ERROR]", error);
      return NextResponse.json(
        {
          status: "error",
          message: error.message || "An unexpected error occurred while proxying dashboard data",
        },
        { status: 500 }
      );
    }
  }
}

export default DashboardDataController;
