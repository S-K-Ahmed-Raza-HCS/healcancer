// Sakhi Care Backend-to-Backend Service

export interface SakhiUser {
  id: string;
  fullName: string;
  email: string;
  role: string;
  createdAt: string;
  updatedAt: string;
}

export interface SakhiCalculatorData {
  id: string;
  userId: string;
  type: string;
  inputs: Record<string, any>;
  results: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface SakhiDashboardResponse {
  status: string;
  data: {
    users: SakhiUser[];
    calculatorData: SakhiCalculatorData[];
  };
}

class SakhiService {
  private static cachedToken: string | null = null;

  private static getRequiredEnv(key: string): string {
    const val = process.env[key];
    if (!val) {
      throw new Error(`Missing required environment variable: ${key}`);
    }
    return val;
  }

  /**
   * Performs authentication handshake to login and retrieve a fresh accessToken
   */
  public static async login(): Promise<string> {
    const baseUrl = this.getRequiredEnv("SAKHI_API_BASE_URL");
    const email = this.getRequiredEnv("SAKHI_ADMIN_EMAIL");
    const password = this.getRequiredEnv("SAKHI_ADMIN_PASSWORD");

    const url = `${baseUrl}/v1/auth/login`;

    console.log(`[SakhiService] Authenticating admin user ${email} at ${url}`);

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(
        `Sakhi Care Authentication failed with status ${response.status}: ${errorText}`
      );
    }

    const json = await response.json();
    // Support multiple common token response shapes
    const token = json.accessToken || json.data?.accessToken || json.token || json.data?.token;

    if (!token) {
      throw new Error("Access token not found in Sakhi Care login response");
    }

    this.cachedToken = token;
    console.log("[SakhiService] Authentication handshake successful, cached token updated");
    return token;
  }

  /**
   * Retrieves dashboard data from Sakhi Care, handles automatic token refreshes on 401
   */
  public static async fetchDashboardData(): Promise<SakhiDashboardResponse> {
    let token = this.cachedToken;
    if (!token) {
      token = await this.login();
    }

    try {
      return await this.fetchWithToken(token);
    } catch (error: any) {
      // If unauthorized, attempt to login again once to refresh cached token
      if (error.message && error.message.includes("401")) {
        console.warn("[SakhiService] Token expired or invalid (401). Retrying with fresh login...");
        token = await this.login();
        return await this.fetchWithToken(token);
      }
      throw error;
    }
  }

  /**
   * Helper to perform GET request to all-data endpoint with authorization headers
   */
  private static async fetchWithToken(token: string): Promise<SakhiDashboardResponse> {
    const baseUrl = this.getRequiredEnv("SAKHI_API_BASE_URL");
    const url = `${baseUrl}/v1/users/all-data`;

    console.log(`[SakhiService] Fetching all dashboard data from ${url}`);

    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    if (response.status === 401) {
      throw new Error("Unauthorized (401) returned from Sakhi Care API");
    }

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to fetch data from Sakhi Care: ${response.status} ${errorText}`);
    }

    const json = await response.json();

    // Map and normalize the response schema to match requested output structure
    const rawUsers = json.users || json.data?.users || [];
    const rawCalculatorData = json.calculatorData || json.data?.calculatorData || [];

    const users: SakhiUser[] = rawUsers.map((u: any) => ({
      id: u.id || u._id || "",
      fullName: u.fullName || u.name || `${u.firstName || ""} ${u.lastName || ""}`.trim() || "N/A",
      email: u.email || "",
      role: u.role || "USER",
      createdAt: u.createdAt || new Date().toISOString(),
      updatedAt: u.updatedAt || new Date().toISOString(),
    }));

    const calculatorData: SakhiCalculatorData[] = rawCalculatorData.map((c: any) => ({
      id: c.id || c._id || "",
      userId: c.userId || c.user || "",
      type: c.type || "unknown",
      inputs: c.inputs || {},
      results: c.results || {},
      createdAt: c.createdAt || new Date().toISOString(),
      updatedAt: c.updatedAt || new Date().toISOString(),
    }));

    return {
      status: "success",
      data: {
        users,
        calculatorData,
      },
    };
  }
}

export default SakhiService;
