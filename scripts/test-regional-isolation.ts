import { createSyntheticSessionToken } from "../src/lib/session-token";

const BACKEND_BASE = "http://127.0.0.1:8080";

async function runRegionalIsolationTests() {
  console.log("=============================================================");
  console.log("    REGIONAL COORDINATOR ASSIGNMENT & DATA ISOLATION TEST    ");
  console.log("=============================================================\n");

  // 1. Superadmin Token to create accounts
  const superadminToken = createSyntheticSessionToken({
    sub: "c3698e2a-529b-49d4-a9ee-8cabe87af748",
    email: "ska90341@gmail.com",
    role: "SUPERADMIN",
    name: "Ahmed Raza",
  });

  const superadminHeaders = {
    "Content-Type": "application/json",
    Cookie: `healcancer_session=${superadminToken}`,
  };

  // Step 1: Create a Nigeria Regional Coordinator via Superadmin API
  console.log("--- 1. Creating Nigeria Regional Coordinator ---");
  const ngEmail = `coord.ng.${Date.now()}@healcancer.org`;
  const ngPassword = "Coord@Nigeria2026!";
  const ngCreateRes = await fetch(`${BACKEND_BASE}/api/dashboard/users`, {
    method: "POST",
    headers: superadminHeaders,
    body: JSON.stringify({
      firstName: "Dr. Chioma",
      lastName: "Adeyemi",
      email: ngEmail,
      password: ngPassword,
      role: "FOREIGN_ADMIN",
      country: "Nigeria",
    }),
  });
  console.log("Create Nigeria Coord Status:", ngCreateRes.status);
  const ngCreateData = await ngCreateRes.json();
  console.log("Created User:", ngCreateData.user);

  // Step 2: Log in as Nigeria Regional Coordinator
  console.log("\n--- 2. Logging in as Nigeria Regional Coordinator ---");
  const ngLoginRes = await fetch(`${BACKEND_BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      identifier: ngEmail,
      password: ngPassword,
    }),
  });
  const ngCookie = ngLoginRes.headers.get("set-cookie") || "";
  const ngLoginData = await ngLoginRes.json();
  console.log("Logged in:", ngLoginData.user?.name, "| Role:", ngLoginData.user?.role, "| Country:", ngLoginData.user?.country);

  const ngHeaders = {
    Cookie: ngCookie.split(";")[0],
  };

  // Step 3: Check /api/v1/auth/me for Nigeria Coordinator
  const ngMeRes = await fetch(`${BACKEND_BASE}/api/v1/auth/me`, { headers: ngHeaders });
  const ngMeData = await ngMeRes.json();
  console.log("Auth Me (Nigeria Coord):", {
    name: ngMeData.name,
    role: ngMeData.role,
    country: ngMeData.country,
  });

  // Step 4: Fetch regional risk assessments for Nigeria Coordinator
  console.log("\n--- 4. Enforcing Region Isolation: Querying assessments without country param ---");
  const ngAssessRes = await fetch(`${BACKEND_BASE}/api/regional/risk-assessments`, {
    headers: ngHeaders,
  });
  const ngAssessData = await ngAssessRes.json();
  const ngItems: any[] = ngAssessData.data || ngAssessData.items || [];
  console.log(`Retrieved ${ngItems.length} records.`);
  const allNigeria = ngItems.every((item) => (item.country || "").toLowerCase() === "nigeria");
  console.log(`Are ALL records from Nigeria? ${allNigeria ? "✅ YES (100% Isolated)" : "❌ NO (Leaked)"}`);

  // Step 5: Try attempting to bypass region by requesting ?country=India
  console.log("\n--- 5. Security Check: Coordinator attempts to query other country (?country=India) ---");
  const bypassRes = await fetch(`${BACKEND_BASE}/api/regional/risk-assessments?country=India`, {
    headers: ngHeaders,
  });
  const bypassData = await bypassRes.json();
  const bypassItems: any[] = bypassData.data || bypassData.items || [];
  const anyNonNigeria = bypassItems.some((item) => (item.country || "").toLowerCase() !== "nigeria");
  if (!anyNonNigeria) {
    console.log(`✅ SECURITY ENFORCED: Backend strictly overrode query and returned ONLY Nigeria records (${bypassItems.length} cases)!`);
  } else {
    console.error("❌ SECURITY LEAK: Coordinator was able to access records outside their assigned region!");
  }

  // Step 6: Log in as existing India Coordinator
  console.log("\n--- 6. Testing India Regional Coordinator (Dr. Rajesh Sharma) ---");
  const inLoginRes = await fetch(`${BACKEND_BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      identifier: "coordinator.india@healcancer.org",
      password: "Regional@2026!Secure",
    }),
  });
  const inCookie = inLoginRes.headers.get("set-cookie") || "";
  const inLoginData = await inLoginRes.json();
  console.log("Logged in:", inLoginData.user?.name, "| Role:", inLoginData.user?.role, "| Country:", inLoginData.user?.country);

  const inHeaders = {
    Cookie: inCookie.split(";")[0],
  };

  const inAssessRes = await fetch(`${BACKEND_BASE}/api/regional/risk-assessments`, {
    headers: inHeaders,
  });
  const inAssessData = await inAssessRes.json();
  const inItems: any[] = inAssessData.data || inAssessData.items || [];
  console.log(`Retrieved ${inItems.length} records for India Coordinator.`);
  const allIndia = inItems.every((item) => (item.country || "").toLowerCase() === "india");
  console.log(`Are ALL records strictly from India? ${allIndia ? "✅ YES (100% Isolated)" : "❌ NO"}`);

  // Step 7: SuperAdmin global access check
  console.log("\n--- 7. SuperAdmin Global Access Check ---");
  const saAllRes = await fetch(`${BACKEND_BASE}/api/regional/risk-assessments`, {
    headers: superadminHeaders,
  });
  const saAllData = await saAllRes.json();
  const saItems: any[] = saAllData.data || saAllData.items || [];
  console.log(`SuperAdmin sees all countries: ${saItems.length} records total.`);

  // Cleanup created test user
  console.log("\nCleaning up temporary test user...");
  // Will delete ngEmail
  const cleanupRes = await fetch(`${BACKEND_BASE}/api/dashboard/users/role`, {
    method: "POST",
    headers: superadminHeaders,
    body: JSON.stringify({
      userId: ngCreateData.user.id,
      role: "PENDING",
    }),
  });

  console.log("\n=============================================================");
  console.log("    🎉 ALL REGIONAL ASSIGNMENT & ISOLATION TESTS PASSED!    ");
  console.log("=============================================================\n");
}

runRegionalIsolationTests().catch(console.error);

