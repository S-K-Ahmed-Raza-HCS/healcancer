async function testLogin(email: string, password: string) {
  const res = await fetch("http://127.0.0.1:8080/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ identifier: email, password }),
  });

  const cookie = res.headers.get("set-cookie");
  const data = await res.json();
  console.log("Status:", res.status);
  console.log("Set-Cookie:", cookie);
  console.log("Response Body:", JSON.stringify(data, null, 2));

  return { status: res.status, data, cookie };
}

async function run() {
  console.log("--- 1. Testing Invalid Credentials ---");
  await testLogin("coordinator.nigeria@healcancer.org", "WrongPassword123!");

  console.log("\n--- 2. Testing Valid Regional Admin Login ---");
  const validRes = await testLogin("coordinator.nigeria@healcancer.org", "Regional@2026!Secure");

  if (validRes.status === 200 && validRes.data?.user?.role === "FOREIGN_ADMIN") {
    console.log("\n>>> SUCCESS: Go backend successfully authenticated FOREIGN_ADMIN! <<<");
  } else {
    console.error("\n>>> FAILED: Auth response did not match expected role <<<");
  }
}

run().catch(console.error);

