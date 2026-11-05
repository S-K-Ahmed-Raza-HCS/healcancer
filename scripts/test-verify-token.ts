import { verifySessionToken } from "../src/lib/session-token";

async function testWithToken() {
  const res = await fetch("http://127.0.0.1:8080/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      identifier: "coordinator.nigeria@healcancer.org",
      password: "Regional@2026!Secure",
    }),
  });

  const data = await res.json();
  const token = data.token;
  console.log("Token received:", token ? token.substring(0, 30) + "..." : null);

  const verified = verifySessionToken(token);
  console.log("Verified in Next.js session-token.ts:", verified);

  if (verified && verified.role === "FOREIGN_ADMIN") {
    console.log(">>> SUCCESS: Next.js successfully verified the Go backend JWT token! <<<");
  } else {
    console.error(">>> FAILED to verify token with default dev secret <<<");
  }
}

testWithToken().catch(console.error);

