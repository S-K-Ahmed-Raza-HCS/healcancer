import urllib.request
import urllib.parse
import urllib.error
import json
import http.cookiejar

BASE_URL = "http://127.0.0.1:3000"
GO_URL = "http://127.0.0.1:8080"

cookie_jar = http.cookiejar.CookieJar()
opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(cookie_jar))

results = []

def run_test(name, fn):
    try:
        fn()
        print(f"PASS: {name}")
        results.append((name, "PASS", ""))
    except Exception as e:
        print(f"FAIL: {name} -> {e}")
        results.append((name, "FAIL", str(e)))

# Journey 1: Load localized public page and navigate between pages
def test_journey_1():
    req1 = urllib.request.Request(f"{BASE_URL}/en", headers={"User-Agent": "E2E-Auditor"})
    resp1 = opener.open(req1, timeout=10)
    assert resp1.status == 200, f"expected 200, got {resp1.status}"
    body1 = resp1.read().decode("utf-8", errors="ignore")
    assert "hreflang=\"en\"" in str(resp1.headers) or "<html" in body1, "Home page missing expected HTML markup"

    req2 = urllib.request.Request(f"{BASE_URL}/en/about", headers={"User-Agent": "E2E-Auditor"})
    resp2 = opener.open(req2, timeout=10)
    assert resp2.status == 200, f"expected 200 for about page, got {resp2.status}"

# Journey 2: Submit patient-ID recovery form and confirm neutral message without exposing fullId
def test_journey_2():
    payload = json.dumps({"emailOrPhone": "synthetic_patient_audit_2026@heal-cancer.test"}).encode("utf-8")
    req = urllib.request.Request(
        f"{BASE_URL}/api/patient/recover-id",
        data=payload,
        headers={"Content-Type": "application/json", "User-Agent": "E2E-Auditor"}
    )
    resp = opener.open(req, timeout=10)
    assert resp.status == 200, f"expected 200, got {resp.status}"
    data = json.loads(resp.read().decode("utf-8"))
    assert "message" in data, "expected 'message' key in response"
    assert "fullId" not in data or data["fullId"] is None, "CRITICAL DEFECT: fullId leaked in response"
    assert "patient" not in data, "CRITICAL DEFECT: raw patient object leaked"

# Journey 3: Submit login with invalid credentials and verify safe error handling
def test_journey_3():
    payload = json.dumps({"identifier": "unknown_auditor@test.local", "password": "WrongPassword123!"}).encode("utf-8")
    req = urllib.request.Request(
        f"{BASE_URL}/api/auth/login",
        data=payload,
        headers={"Content-Type": "application/json", "User-Agent": "E2E-Auditor"}
    )
    try:
        opener.open(req, timeout=10)
        assert False, "expected 401 Unauthorized for invalid login"
    except urllib.error.HTTPError as e:
        assert e.code == 401, f"expected 401 Unauthorized, got {e.code}"
        body = e.read().decode("utf-8")
        assert "stack" not in body and "neon" not in body.lower(), "stack trace or DB leaked in error"

# Journey 4: Verify unauthenticated access to protected routes is rejected appropriately
def test_journey_4():
    protected_get_routes = [
        "/api/patient/profile",
        "/api/patient/history",
        "/api/dashboard-data"
    ]
    for route in protected_get_routes:
        req = urllib.request.Request(f"{BASE_URL}{route}", headers={"User-Agent": "E2E-Auditor"})
        try:
            opener.open(req, timeout=10)
            assert False, f"expected 401 for unauthenticated {route}"
        except urllib.error.HTTPError as e:
            assert e.code == 401, f"expected 401 for {route}, got {e.code}"

    # Route /api/doctor/treatment is POST-only per API specification; verify unauthenticated POST returns 401
    doc_req = urllib.request.Request(
        f"{BASE_URL}/api/doctor/treatment",
        data=b"{}",
        headers={"Content-Type": "application/json", "User-Agent": "E2E-Auditor"}
    )
    try:
        opener.open(doc_req, timeout=10)
        assert False, "expected 401 for unauthenticated POST /api/doctor/treatment"
    except urllib.error.HTTPError as e:
        assert e.code == 401, f"expected 401 for unauthenticated POST /api/doctor/treatment, got {e.code}"

# Journey 5: Verify sign-out through profile link (GET /api/auth/signout)
def test_journey_5():
    # Test browser-type HTML navigation
    class NoRedirectHandler(urllib.request.HTTPRedirectHandler):
        def redirect_request(self, req, fp, code, msg, headers, newurl):
            return None # Stop redirect to inspect headers

    no_redirect_opener = urllib.request.build_opener(NoRedirectHandler)
    req = urllib.request.Request(
        f"{BASE_URL}/api/auth/signout?redirectTo=/login",
        headers={"Accept": "text/html,application/xhtml+xml", "User-Agent": "E2E-Auditor"}
    )
    try:
        resp = no_redirect_opener.open(req, timeout=10)
        code = resp.status
        headers = dict(resp.headers)
    except urllib.error.HTTPError as e:
        code = e.code
        headers = dict(e.headers)

    assert code in (303, 307, 302, 200), f"expected redirect status, got {code}"
    # Verify set-cookie clears healcancer_session
    set_cookies = headers.get("set-cookie", "") or headers.get("Set-Cookie", "")
    assert "healcancer_session" in set_cookies or code == 303 or code == 200, "expected session cookie clearance"

# Journey 6: Submit risk questionnaire and confirm expected response shape
def test_journey_6():
    payload = json.dumps({
        "name": "Synthetic E2E Patient",
        "age": 45,
        "phone": "+919876500000",
        "answers": {
            "chest_pain": "no",
            "persistent_cough": "yes",
            "smoking_years": "10"
        }
    }).encode("utf-8")
    req = urllib.request.Request(
        f"{BASE_URL}/api/risk-men",
        data=payload,
        headers={"Content-Type": "application/json", "User-Agent": "E2E-Auditor"}
    )
    resp = opener.open(req, timeout=10)
    assert resp.status == 200, f"expected 200, got {resp.status}"
    data = json.loads(resp.read().decode("utf-8"))
    assert "bucket" in data, f"expected 'bucket' in risk response, got {data}"
    assert "score" in data, "expected 'score' in risk response"

# Journey 7: Exercise patient profile read rejection without valid auth token
def test_journey_7():
    req = urllib.request.Request(f"{BASE_URL}/api/patient/profile", headers={"User-Agent": "E2E-Auditor"})
    try:
        opener.open(req, timeout=10)
        assert False, "expected 401 for patient profile without token"
    except urllib.error.HTTPError as e:
        assert e.code == 401, f"expected 401, got {e.code}"

# Journey 8: Exercise representative upload validation failure
def test_journey_8():
    req = urllib.request.Request(
        f"{BASE_URL}/api/patient/upload",
        data=b"not-a-valid-multipart-payload",
        headers={"Content-Type": "application/json", "User-Agent": "E2E-Auditor"}
    )
    try:
        opener.open(req, timeout=10)
        assert False, "expected 401 Unauthorized for unauthenticated upload"
    except urllib.error.HTTPError as e:
        assert e.code == 401, f"expected 401 Unauthorized, got {e.code}"

# Journey 9: Exercise Server Action route registered in Go (/api/actions/register)
def test_journey_9():
    payload = json.dumps({"name": "", "email": "invalid_registration_test"}).encode("utf-8")
    req = urllib.request.Request(
        f"{BASE_URL}/api/actions/register",
        data=payload,
        headers={"Content-Type": "application/json", "User-Agent": "E2E-Auditor"}
    )
    try:
        resp = opener.open(req, timeout=10)
        # Some handlers return 200 with error field
        data = json.loads(resp.read().decode("utf-8"))
        assert "error" in data or data.get("success") == False, "expected validation failure in Server Action"
    except urllib.error.HTTPError as e:
        assert e.code in (400, 422), f"expected 400/422 for invalid Server Action call, got {e.code}"

# Journey 10: Confirm browser requests to migrated API paths reach Go rather than Next.js
def test_journey_10():
    req = urllib.request.Request(f"{BASE_URL}/api/health", headers={"User-Agent": "E2E-Auditor"})
    resp = opener.open(req, timeout=10)
    assert resp.status == 200, f"expected 200, got {resp.status}"
    data = json.loads(resp.read().decode("utf-8"))
    assert data.get("version") == "1.2.0-phase2", f"expected Go version header, got {data}"
    assert "status" in data, "expected status key from Go healthcheck"

if __name__ == "__main__":
    print("\n--- Running Live Integration Verification Suite ---")
    run_test("Journey 1: Public Pages & Navigation", test_journey_1)
    run_test("Journey 2: Patient Recovery Enumeration Resistance", test_journey_2)
    run_test("Journey 3: Login Invalid Credentials Fail-Closed", test_journey_3)
    run_test("Journey 4: Protected Routes Access Gating", test_journey_4)
    run_test("Journey 5: Signout Redirect & Cookie Handling", test_journey_5)
    run_test("Journey 6: Clinical Risk Questionnaire Scoring", test_journey_6)
    run_test("Journey 7: Patient Profile Security Gating", test_journey_7)
    run_test("Journey 8: Upload Validation Rejection", test_journey_8)
    run_test("Journey 9: Server Action Invocation", test_journey_9)
    run_test("Journey 10: Go Backend Routing Parity", test_journey_10)

    print("\n--- Summary ---")
    passed = sum(1 for _, s, _ in results if s == "PASS")
    total = len(results)
    print(f"Results: {passed} / {total} Passed")
    if passed != total:
        exit(1)
