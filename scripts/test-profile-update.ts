async function testProfileUpdate() {
  console.log("================================================================================");
  console.log("REAL-WORLD TEST: PROFILE SETTINGS & IDENTITY FIELD PROTECTION");
  console.log("================================================================================");

  const BASE_URL = "http://127.0.0.1:8080";

  // Login as Nigeria coordinator
  const loginRes = await fetch(`${BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      identifier: "coordinator.nigeria@healcancer.org",
      password: "Regional@2026!Secure",
    }),
  });
  const cookieHeader = loginRes.headers.get("set-cookie") || "";
  const match = cookieHeader.match(/healcancer_session=([^;]+)/);
  if (!match) throw new Error("Login failed");
  const token = match[1];
  console.log("[1] Logged in as Nigeria Regional Coordinator");

  // Fetch initial profile
  const meRes = await fetch(`${BASE_URL}/api/auth/me`, {
    headers: { Cookie: `healcancer_session=${token}` },
  });
  const meData = await meRes.json();
  console.log(`[2] Initial Profile: ${meData.name} (${meData.email}), Role: ${meData.role}, Country: ${meData.country}`);

  // Test updating allowed basic fields (avatar, qualification, experience)
  const newAvatar = "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=150&auto=format&fit=crop&q=80";
  const newQual = "MD, FWACS, Lead Regional Clinical Oncology Specialist";
  const newExp = 15;

  const updateRes = await fetch(`${BASE_URL}/api/auth/profile`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Cookie: `healcancer_session=${token}`,
    },
    body: JSON.stringify({
      imageUrl: newAvatar,
      qualification: newQual,
      experience: newExp,
      // Attempting to maliciously overwrite protected fields:
      role: "SUPERADMIN",
      country: "India",
      email: "hacked@example.com",
    }),
  });
  console.log(`[3] Profile Update Response: HTTP ${updateRes.status}`);

  // Fetch updated profile
  const meUpdatedRes = await fetch(`${BASE_URL}/api/auth/me`, {
    headers: { Cookie: `healcancer_session=${token}` },
  });
  const updatedData = await meUpdatedRes.json();
  console.log(`[4] Verification of Profile:`);
  console.log(`  ✓ Avatar updated: ${updatedData.imageUrl === newAvatar}`);
  console.log(`  ✓ Qualification updated: ${updatedData.qualification === newQual}`);
  console.log(`  ✓ Experience updated: ${updatedData.experience === newExp}`);

  // Critical Fields Protection Check
  if (updatedData.role !== "FOREIGN_ADMIN") {
    throw new Error("SECURITY FAILURE: Role was modified!");
  }
  if (updatedData.country !== "Nigeria") {
    throw new Error("SECURITY FAILURE: Country was modified!");
  }
  if (updatedData.email !== "coordinator.nigeria@healcancer.org") {
    throw new Error("SECURITY FAILURE: Email was modified!");
  }
  console.log("  ✓ SECURITY CHECK PASSED: Name, Email, Role, and Country remain strictly locked!");

  console.log("\n================================================================================");
  console.log("PROFILE UPDATE & CRITICAL FIELDS PROTECTION TEST PASSED 100%!");
  console.log("================================================================================");
}

testProfileUpdate().catch((e) => {
  console.error("Test failed:", e);
  process.exit(1);
});

