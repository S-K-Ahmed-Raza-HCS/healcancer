async function testMe() {
  const loginRes = await fetch("http://127.0.0.1:8080/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      identifier: "coordinator.nigeria@healcancer.org",
      password: "Regional@2026!Secure",
    }),
  });

  const cookie = loginRes.headers.get("set-cookie");
  console.log("Cookie received:", cookie ? "Yes" : "No");

  const meRes = await fetch("http://127.0.0.1:8080/api/v1/auth/me", {
    headers: {
      Cookie: cookie || "",
    },
  });

  const meData = await meRes.json();
  console.log("ME response:", meData);
}

testMe().catch(console.error);

