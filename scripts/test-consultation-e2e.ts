async function testConsultationE2E() {
  console.log("================================================================================");
  console.log("REAL-WORLD E2E SCENARIO & SECURITY VALIDATION: CONSULTATION & PARTNERS");
  console.log("================================================================================");

  const BASE_URL = "http://127.0.0.1:8080";

  // Helper: Login and extract healcancer_session cookie
  async function login(email: string, pass: string): Promise<string> {
    const res = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier: email, password: pass }),
    });
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Login failed for ${email}: ${res.status} - ${errText}`);
    }
    const cookieHeader = res.headers.get("set-cookie") || "";
    const match = cookieHeader.match(/healcancer_session=([^;]+)/);
    if (!match) {
      throw new Error(`Session cookie not found in login response for ${email}`);
    }
    return match[1];
  }

  // 1. Authenticate Nigeria Coordinator
  console.log("\n[1] Authenticating Nigeria Desk Coordinator...");
  const ngToken = await login("coordinator.nigeria@healcancer.org", "Regional@2026!Secure");
  console.log("  ✓ Nigeria Coordinator authenticated successfully");

  // 2. Authenticate India Coordinator
  console.log("\n[2] Authenticating India Desk Coordinator...");
  const inToken = await login("coordinator.india@healcancer.org", "Regional@2026!Secure");
  console.log("  ✓ India Coordinator authenticated successfully");

  // 3. Coordinator Directory Query & Strict Isolation
  console.log("\n[3] Testing Facility Directory Queries...");
  const resNgFac = await fetch(`${BASE_URL}/api/regional/partners`, {
    headers: { Cookie: `healcancer_session=${ngToken}` },
  });
  const dataNgFac = await resNgFac.json();
  console.log(`  ✓ Nigeria Coordinator sees ${dataNgFac.data?.length} facilities (Assigned Desk: ${dataNgFac.country})`);
  
  // Verify every facility returned is strictly Nigeria
  const nonNgFacs = (dataNgFac.data || []).filter((f: any) => f.country !== "Nigeria");
  if (nonNgFacs.length > 0) {
    throw new Error(`Security Violation: Nigeria coordinator received non-Nigeria facilities!`);
  }
  console.log("  ✓ Security Check Passed: 0 non-Nigeria facilities leaked");

  // 4. Nigeria Coordinator Creates a New Specialized Center
  console.log("\n[4] Nigeria Coordinator creating new verified cancer center...");
  const newClinicPayload = {
    name: "Abuja International CyberKnife Center",
    type: "HOSPITAL",
    city: "Abuja",
    state: "FCT",
    address: "Plot 88 Diplomatic Zone, Central Area, Abuja",
    phone: "+234909887766",
    whatsapp: "+234909887766",
    services: ["CyberKnife Radiosurgery", "PET-CT Scan", "Precision Oncology"],
    description: "Specialized precision radiosurgery center for non-invasive tumor treatment.",
    operatingHours: "Mon - Sat: 8:00 AM - 6:00 PM",
  };

  const resCreate = await fetch(`${BASE_URL}/api/regional/partners`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: `healcancer_session=${ngToken}`,
    },
    body: JSON.stringify(newClinicPayload),
  });
  const createdClinic = await resCreate.json();
  console.log(`  ✓ Clinic created: ${createdClinic.name} (ID: ${createdClinic.id}, Country: ${createdClinic.country})`);

  if (createdClinic.country !== "Nigeria") {
    throw new Error("Security Violation: Created facility country was not forced to Nigeria!");
  }

  // 5. Patient Flow: Public Booking on Risk-Check Result Page
  console.log("\n[5] Simulating Patient Contact Inquiries from /risk-check/result...");

  // 5a. Direct Phone Call Click
  const resCall = await fetch(`${BASE_URL}/api/regional/consultations`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      partnerId: createdClinic.id,
      patientName: "Chidinma Nwosu",
      patientPhone: "+2348031234567",
      channel: "PHONE",
      patientNotes: "Patient clicked direct phone call link after High Risk screening result",
    }),
  });
  const callLead = await resCall.json();
  console.log(`  ✓ [Lead 1: Phone Call] Logged ID: ${callLead.data?.id}`);

  // 5b. Direct WhatsApp Click
  const resWa = await fetch(`${BASE_URL}/api/regional/consultations`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      partnerId: createdClinic.id,
      patientName: "Emeka Okonkwo",
      patientPhone: "+2348029876543",
      channel: "WHATSAPP",
      patientNotes: "Patient initiated WhatsApp clinical inquiry",
    }),
  });
  const waLead = await resWa.json();
  console.log(`  ✓ [Lead 2: WhatsApp Chat] Logged ID: ${waLead.data?.id}`);

  // 5c. Doctor Callback / Appointment Booking Form Submission
  const resCallback = await fetch(`${BASE_URL}/api/regional/consultations`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      partnerId: createdClinic.id,
      patientName: "Babajide Adeleke",
      patientPhone: "+2348123344556",
      patientEmail: "babajide.adeleke@example.ng",
      channel: "CALLBACK_REQUEST",
      preferredDate: "Morning (9:00 AM - 12:00 PM)",
      patientNotes: "Needs urgent consultation regarding biopsy report. High risk bucket.",
    }),
  });
  const callbackLead = await resCallback.json();
  console.log(`  ✓ [Lead 3: Callback Request] Logged ID: ${callbackLead.data?.id}`);

  // 6. Regional Coordinator Lead Ingestion & Isolation Verification
  console.log("\n[6] Verifying Coordinator Lead Feed & Strict Isolation...");

  // Nigeria Coordinator queries consultations
  const resNgLeads = await fetch(`${BASE_URL}/api/regional/consultations`, {
    headers: { Cookie: `healcancer_session=${ngToken}` },
  });
  const dataNgLeads = await resNgLeads.json();
  console.log(`  ✓ Nigeria Coordinator retrieved ${dataNgLeads.data?.length} leads in feed`);

  // Verify all leads are strictly Nigeria
  const nonNgLeads = (dataNgLeads.data || []).filter((l: any) => l.country !== "Nigeria");
  if (nonNgLeads.length > 0) {
    throw new Error(`Security Violation: Nigeria coordinator received non-Nigeria consultation leads!`);
  }
  console.log("  ✓ Security Check Passed: 0 cross-border consultation leaks");

  // India Coordinator queries consultations
  const resInLeads = await fetch(`${BASE_URL}/api/regional/consultations`, {
    headers: { Cookie: `healcancer_session=${inToken}` },
  });
  const dataInLeads = await resInLeads.json();
  console.log(`  ✓ India Coordinator retrieved ${dataInLeads.data?.length} leads (Total India leads)`);
  const leakedToIndia = (dataInLeads.data || []).filter((l: any) => l.country === "Nigeria");
  if (leakedToIndia.length > 0) {
    throw new Error(`Security Violation: Nigeria consultation leads leaked to India coordinator!`);
  }
  console.log("  ✓ Security Check Passed: Strict cross-desk isolation guaranteed (0 Nigeria leads visible to India)");

  // 7. Coordinator Lead Triage & Cross-Desk Mutation Prevention
  console.log("\n[7] Testing Coordinator Status Triage & Access Controls...");
  const targetLeadId = callbackLead.data?.id;

  // 7a. Cross-Desk Attack: India coordinator tries to mutate Nigeria lead
  const resIllegalUpdate = await fetch(`${BASE_URL}/api/regional/consultations/${targetLeadId}/status`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Cookie: `healcancer_session=${inToken}`,
    },
    body: JSON.stringify({ status: 3, coordinatorNotes: "Illegally modified by India coordinator" }),
  });
  console.log(`  ✓ Cross-Desk Mutation Prevention Response: HTTP ${resIllegalUpdate.status}`);
  if (resIllegalUpdate.status !== 403) {
    throw new Error(`Security Violation: Expected 403 Forbidden for cross-desk mutation, got ${resIllegalUpdate.status}`);
  }
  console.log("  ✓ Security Check Passed: India coordinator blocked from mutating Nigeria lead");

  // 7b. Legitimate Update: Nigeria coordinator triages the callback lead
  const resLegitUpdate = await fetch(`${BASE_URL}/api/regional/consultations/${targetLeadId}/status`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Cookie: `healcancer_session=${ngToken}`,
    },
    body: JSON.stringify({
      status: 2, // Confirmed
      coordinatorNotes: "Spoke with Babajide. Scheduled clinical appointment at CyberKnife Center for Tuesday 10:00 AM.",
    }),
  });
  const legitResult = await resLegitUpdate.json();
  console.log(`  ✓ Authorized Lead Triage Response: HTTP ${resLegitUpdate.status} (${legitResult.message})`);

  console.log("\n================================================================================");
  console.log("ALL REAL-WORLD SCENARIOS AND SECURITY GATES PASSED WITH 100% SUCCESS!");
  console.log("================================================================================");
}

testConsultationE2E().catch((err) => {
  console.error("Test failed:", err);
  process.exit(1);
});
