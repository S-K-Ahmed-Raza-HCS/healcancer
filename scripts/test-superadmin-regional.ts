import { createSyntheticSessionToken } from "../src/lib/session-token";

const BACKEND_BASE = "http://127.0.0.1:8080";

async function testSuperadminManagement() {
  console.log("=== Testing Superadmin Management for FOREIGN_ADMIN Role ===\n");

  // 1. Generate Superadmin Session Token
  const superadminToken = createSyntheticSessionToken({
    sub: "c3698e2a-529b-49d4-a9ee-8cabe87af748",
    email: "ska90341@gmail.com",
    role: "SUPERADMIN",
    name: "Ahmed Raza",
  });

  const headers = {
    "Content-Type": "application/json",
    Cookie: `healcancer_session=${superadminToken}`,
  };

  // 2. Fetch Users List (GET /api/dashboard/users)
  console.log("Step 1: Listing users via GET /api/dashboard/users...");
  const listRes = await fetch(`${BACKEND_BASE}/api/dashboard/users`, { headers });
  console.log("List status:", listRes.status);
  const users = await listRes.json();
  const foreignAdmins = users.filter((u: any) => u.role === "FOREIGN_ADMIN");
  console.log(`Found ${foreignAdmins.length} existing FOREIGN_ADMIN users in list.`);
  foreignAdmins.forEach((u: any) => {
    console.log(` - ${u.firstName} ${u.lastName} (${u.email}): ${u.role}`);
  });

  // 3. Create a new FOREIGN_ADMIN via Superadmin endpoint (POST /api/dashboard/users)
  console.log("\nStep 2: Creating new Regional Coordinator via POST /api/dashboard/users...");
  const testEmail = `coordinator.test.${Date.now()}@healcancer.org`;
  const createRes = await fetch(`${BACKEND_BASE}/api/dashboard/users`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      firstName: "Dr. Kofi",
      lastName: "Mensah",
      email: testEmail,
      password: "Regional@TestPass2026!",
      role: "FOREIGN_ADMIN",
      qualification: "MBBS, MPH",
      experience: 8,
    }),
  });
  console.log("Create status:", createRes.status);
  const createData = await createRes.json();
  console.log("Create response:", JSON.stringify(createData, null, 2));

  const newUserId = createData.user?.id;
  if (!newUserId) {
    throw new Error("Failed to create user");
  }

  // 4. Update Role via Superadmin endpoint (POST /api/dashboard/users/role)
  console.log("\nStep 3: Changing role from FOREIGN_ADMIN to DOCTOR...");
  const updateRes1 = await fetch(`${BACKEND_BASE}/api/dashboard/users/role`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      userId: newUserId,
      role: "DOCTOR",
    }),
  });
  console.log("Update to DOCTOR status:", updateRes1.status);
  const updateData1 = await updateRes1.json();
  console.log("Update to DOCTOR response:", JSON.stringify(updateData1, null, 2));

  console.log("\nStep 4: Changing role back from DOCTOR to FOREIGN_ADMIN...");
  const updateRes2 = await fetch(`${BACKEND_BASE}/api/dashboard/users/role`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      userId: newUserId,
      role: "FOREIGN_ADMIN",
    }),
  });
  console.log("Update to FOREIGN_ADMIN status:", updateRes2.status);
  const updateData2 = await updateRes2.json();
  console.log("Update to FOREIGN_ADMIN response:", JSON.stringify(updateData2, null, 2));

  // 5. Verify the user can log in with new role FOREIGN_ADMIN
  console.log("\nStep 5: Verifying created coordinator can log in...");
  const loginRes = await fetch(`${BACKEND_BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      identifier: testEmail,
      password: "Regional@TestPass2026!",
    }),
  });
  console.log("Login status:", loginRes.status);
  const loginData = await loginRes.json();
  console.log("Login user role:", loginData.user?.role);

  if (loginData.user?.role === "FOREIGN_ADMIN") {
    console.log("\n🎉 SUCCESS: Superadmin can seamlessly create and manage FOREIGN_ADMIN accounts!");
  } else {
    console.error("\n❌ FAILED: Role did not match FOREIGN_ADMIN");
  }
}

testSuperadminManagement().catch(console.error);

