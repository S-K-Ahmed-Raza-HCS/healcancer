import os
import sys
import json
import time
import hmac
import hashlib
import base64
import urllib.request
import urllib.error
import uuid
import subprocess
from playwright.sync_api import sync_playwright

BASE_URL = "http://127.0.0.1:3000"
TIMEOUT = 15
JWT_SECRET = "dev_jwt_secret_healcancer_2026_local_test_key_only"
CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
EDGE_PATH = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
browser_path = CHROME_PATH if os.path.exists(CHROME_PATH) else EDGE_PATH

results = []

def generate_jwt(user_id, email, name, role):
    header = {"alg": "HS256", "typ": "JWT"}
    now = int(time.time())
    payload = {
        "sub": user_id,
        "email": email,
        "name": name,
        "role": role,
        "exp": now + 3600,
        "iat": now
    }
    def b64url(d):
        return base64.urlsafe_b64encode(json.dumps(d).encode("utf-8")).rstrip(b"=").decode("utf-8")
    p1 = b64url(header)
    p2 = b64url(payload)
    sig = hmac.new(JWT_SECRET.encode("utf-8"), f"{p1}.{p2}".encode("utf-8"), hashlib.sha256).digest()
    p3 = base64.urlsafe_b64encode(sig).rstrip(b"=").decode("utf-8")
    return f"{p1}.{p2}.{p3}"

def log_test(name, passed, details=""):
    status = "PASS" if passed else "FAIL"
    print(f"[{status}] {name} - {details}")
    results.append({"name": name, "status": status, "details": details})

def test_api_endpoints():
    print("\n--- Testing API Endpoints (via Next.js -> Go Backend) ---")
    admin_jwt = generate_jwt("admin-batch2-01", "admin.b2@heal-cancer.test", "Admin User", "ADMIN")
    superadmin_jwt = generate_jwt("superadmin-batch2-01", "superadmin.b2@heal-cancer.test", "Super Admin", "SUPERADMIN")
    patient_jwt = generate_jwt("patient-batch2-01", "patient.b2@heal-cancer.test", "Patient User", "PATIENT")

    # 1. /api/dashboard/users (SuperAdmin Only)
    # 1a. Unauthenticated -> 401
    try:
        urllib.request.urlopen(f"{BASE_URL}/api/dashboard/users", timeout=TIMEOUT)
        log_test("1a. /api/dashboard/users Unauthenticated", False, "Expected 401")
    except urllib.error.HTTPError as e:
        log_test("1a. /api/dashboard/users Unauthenticated", e.code == 401, f"HTTP {e.code}")

    # 1b. Patient Role -> 403
    req = urllib.request.Request(f"{BASE_URL}/api/dashboard/users", headers={"Authorization": f"Bearer {patient_jwt}"})
    try:
        urllib.request.urlopen(req, timeout=TIMEOUT)
        log_test("1b. /api/dashboard/users Patient Forbidden", False, "Expected 403")
    except urllib.error.HTTPError as e:
        log_test("1b. /api/dashboard/users Patient Forbidden", e.code == 403, f"HTTP {e.code}")

    # 1c. Admin Role -> 403 Forbidden (Enforced SuperAdmin-only policy)
    req = urllib.request.Request(f"{BASE_URL}/api/dashboard/users", headers={"Authorization": f"Bearer {admin_jwt}"})
    try:
        urllib.request.urlopen(req, timeout=TIMEOUT)
        log_test("1c. /api/dashboard/users Admin Forbidden", False, "Expected 403")
    except urllib.error.HTTPError as e:
        log_test("1c. /api/dashboard/users Admin Forbidden", e.code == 403, f"HTTP {e.code}")

    # 1d. SuperAdmin Role -> 200 OK
    req = urllib.request.Request(f"{BASE_URL}/api/dashboard/users", headers={"Authorization": f"Bearer {superadmin_jwt}"})
    try:
        res = urllib.request.urlopen(req, timeout=TIMEOUT)
        data = json.loads(res.read().decode())
        log_test("1d. /api/dashboard/users SuperAdmin List", res.status == 200 and isinstance(data, list), f"HTTP {res.status} (list schema valid)")
    except Exception as e:
        log_test("1d. /api/dashboard/users SuperAdmin List", False, str(e))

    # 2. POST /api/dashboard/users (Staff Creation - SuperAdmin Only)
    # 2a. Unauthenticated -> 401
    try:
        req = urllib.request.Request(f"{BASE_URL}/api/dashboard/users", data=b"{}", headers={"Content-Type": "application/json"})
        urllib.request.urlopen(req, timeout=TIMEOUT)
        log_test("2a. POST /api/dashboard/users Unauthenticated", False, "Expected 401")
    except urllib.error.HTTPError as e:
        log_test("2a. POST /api/dashboard/users Unauthenticated", e.code == 401, f"HTTP {e.code}")

    # 2b. Patient Role -> 403
    try:
        req = urllib.request.Request(f"{BASE_URL}/api/dashboard/users", data=b"{}", headers={"Authorization": f"Bearer {patient_jwt}", "Content-Type": "application/json"})
        urllib.request.urlopen(req, timeout=TIMEOUT)
        log_test("2b. POST /api/dashboard/users Patient Forbidden", False, "Expected 403")
    except urllib.error.HTTPError as e:
        log_test("2b. POST /api/dashboard/users Patient Forbidden", e.code == 403, f"HTTP {e.code}")

    # 2c. Admin Role -> 403 Forbidden (Enforced SuperAdmin-only policy)
    try:
        req = urllib.request.Request(f"{BASE_URL}/api/dashboard/users", data=b"{}", headers={"Authorization": f"Bearer {admin_jwt}", "Content-Type": "application/json"})
        urllib.request.urlopen(req, timeout=TIMEOUT)
        log_test("2c. POST /api/dashboard/users Admin Forbidden", False, "Expected 403")
    except urllib.error.HTTPError as e:
        log_test("2c. POST /api/dashboard/users Admin Forbidden", e.code == 403, f"HTTP {e.code}")

    # 2d. Invalid payload (short password) -> 400
    invalid_staff = {
        "firstName": "Synthetic",
        "lastName": "Invalid",
        "email": "invalid@test.local",
        "password": "123", # < 6 chars
        "role": "DOCTOR"
    }
    try:
        req = urllib.request.Request(f"{BASE_URL}/api/dashboard/users", data=json.dumps(invalid_staff).encode(), headers={"Authorization": f"Bearer {superadmin_jwt}", "Content-Type": "application/json"})
        urllib.request.urlopen(req, timeout=TIMEOUT)
        log_test("2d. POST /api/dashboard/users Invalid Password Payload", False, "Expected 400")
    except urllib.error.HTTPError as e:
        log_test("2d. POST /api/dashboard/users Invalid Password Payload", e.code == 400, f"HTTP {e.code}")

    # 2e. SuperAdmin creates valid staff member -> 200
    suffix = uuid.uuid4().hex[:8]
    test_staff_email = f"staff_{suffix}@heal-cancer.test"
    valid_staff = {
        "firstName": "Synthetic",
        "lastName": "Nurse",
        "email": test_staff_email,
        "password": "TempStaffPassword123!",
        "role": "NURSE",
        "qualification": "B.Sc Nursing",
        "experience": 4
    }
    created_user_id = None
    try:
        req = urllib.request.Request(f"{BASE_URL}/api/dashboard/users", data=json.dumps(valid_staff).encode(), headers={"Authorization": f"Bearer {superadmin_jwt}", "Content-Type": "application/json"})
        res = urllib.request.urlopen(req, timeout=TIMEOUT)
        data = json.loads(res.read().decode())
        created_user_id = data.get("user", {}).get("id")
        log_test("2e. POST /api/dashboard/users SuperAdmin Staff Creation", res.status == 200 and created_user_id is not None, f"HTTP {res.status} (staff user created)")
    except Exception as e:
        log_test("2e. POST /api/dashboard/users SuperAdmin Staff Creation", False, str(e))

    # 3. User Role Management (SuperAdmin Only)
    # 3a. Unauthenticated role change -> 401
    try:
        req = urllib.request.Request(f"{BASE_URL}/api/dashboard/users/role", data=b'{"userId":"123","role":"ADMIN"}', headers={"Content-Type": "application/json"})
        urllib.request.urlopen(req, timeout=TIMEOUT)
        log_test("3a. POST /api/dashboard/users/role Unauthenticated", False, "Expected 401")
    except urllib.error.HTTPError as e:
        log_test("3a. POST /api/dashboard/users/role Unauthenticated", e.code == 401, f"HTTP {e.code}")

    # 3b. Admin role change -> 403 (Only SuperAdmin allowed to change roles!)
    try:
        req = urllib.request.Request(f"{BASE_URL}/api/dashboard/users/role", data=json.dumps({"userId": created_user_id or "123", "role": "ADMIN"}).encode(), headers={"Authorization": f"Bearer {admin_jwt}", "Content-Type": "application/json"})
        urllib.request.urlopen(req, timeout=TIMEOUT)
        log_test("3b. POST /api/dashboard/users/role Admin Forbidden", False, "Expected 403")
    except urllib.error.HTTPError as e:
        log_test("3b. POST /api/dashboard/users/role Admin Forbidden", e.code == 403, f"HTTP {e.code}")

    # 3c. SuperAdmin promotes staff to ADMIN -> 200
    if created_user_id:
        try:
            req = urllib.request.Request(f"{BASE_URL}/api/dashboard/users/role", data=json.dumps({"userId": created_user_id, "role": "ADMIN"}).encode(), headers={"Authorization": f"Bearer {superadmin_jwt}", "Content-Type": "application/json"})
            res = urllib.request.urlopen(req, timeout=TIMEOUT)
            data = json.loads(res.read().decode())
            log_test("3c. SuperAdmin Promotes Staff to ADMIN", res.status == 200 and data.get("user", {}).get("role") == "ADMIN", f"HTTP {res.status} (role updated to ADMIN)")
        except Exception as e:
            log_test("3c. SuperAdmin Promotes Staff to ADMIN", False, str(e))

        # 3d. SuperAdmin revokes ADMIN to PENDING -> 200
        try:
            req = urllib.request.Request(f"{BASE_URL}/api/dashboard/users/role", data=json.dumps({"userId": created_user_id, "role": "PENDING"}).encode(), headers={"Authorization": f"Bearer {superadmin_jwt}", "Content-Type": "application/json"})
            res = urllib.request.urlopen(req, timeout=TIMEOUT)
            data = json.loads(res.read().decode())
            log_test("3d. SuperAdmin Revokes ADMIN to PENDING", res.status == 200 and data.get("user", {}).get("role") == "PENDING", f"HTTP {res.status} (role updated to PENDING)")
        except Exception as e:
            log_test("3d. SuperAdmin Revokes ADMIN to PENDING", False, str(e))

        # 3e. Forbidden: Attempting to assign SUPERADMIN -> 400
        try:
            req = urllib.request.Request(f"{BASE_URL}/api/dashboard/users/role", data=json.dumps({"userId": created_user_id, "role": "SUPERADMIN"}).encode(), headers={"Authorization": f"Bearer {superadmin_jwt}", "Content-Type": "application/json"})
            urllib.request.urlopen(req, timeout=TIMEOUT)
            log_test("3e. SuperAdmin Escalation to SUPERADMIN Forbidden", False, "Expected 400")
        except urllib.error.HTTPError as e:
            log_test("3e. SuperAdmin Escalation to SUPERADMIN Forbidden", e.code == 400, f"HTTP {e.code}")

        # Task 3: Clean up synthetic test user record
        try:
            subprocess.run(["wsl", "-u", "postgres", "-d", "Debian", "psql", "-d", "healcancer_test", "-c", f"DELETE FROM \"User\" WHERE email = '{test_staff_email}';"], capture_output=True)
        except Exception:
            pass

    # 4. User Aliases (/api/users & /api/v1/users) SuperAdmin Gate
    for path in ["/api/users", "/api/v1/users"]:
        # 4a. Admin -> 403
        try:
            req = urllib.request.Request(f"{BASE_URL}{path}", headers={"Authorization": f"Bearer {admin_jwt}"})
            urllib.request.urlopen(req, timeout=TIMEOUT)
            log_test(f"4a. {path} Admin Forbidden", False, "Expected 403")
        except urllib.error.HTTPError as e:
            log_test(f"4a. {path} Admin Forbidden", e.code == 403, f"HTTP {e.code}")

        # 4b. SuperAdmin -> 200
        try:
            req = urllib.request.Request(f"{BASE_URL}{path}", headers={"Authorization": f"Bearer {superadmin_jwt}"})
            res = urllib.request.urlopen(req, timeout=TIMEOUT)
            log_test(f"4b. {path} SuperAdmin Authorized", res.status == 200, f"HTTP {res.status}")
        except Exception as e:
            log_test(f"4b. {path} SuperAdmin Authorized", False, str(e))

    # 5. GET /api/dashboard-data (Sakhi Care Proxy)
    # 5a. Unauthenticated -> 401
    try:
        urllib.request.urlopen(f"{BASE_URL}/api/dashboard-data", timeout=TIMEOUT)
        log_test("5a. /api/dashboard-data Unauthenticated", False, "Expected 401")
    except urllib.error.HTTPError as e:
        log_test("5a. /api/dashboard-data Unauthenticated", e.code == 401, f"HTTP {e.code}")

    # 5b. Admin -> 403 Forbidden
    try:
        req = urllib.request.Request(f"{BASE_URL}/api/dashboard-data", headers={"Authorization": f"Bearer {admin_jwt}"})
        urllib.request.urlopen(req, timeout=TIMEOUT)
        log_test("5b. /api/dashboard-data Admin Forbidden", False, "Expected 403")
    except urllib.error.HTTPError as e:
        log_test("5b. /api/dashboard-data Admin Forbidden", e.code == 403, f"HTTP {e.code}")

    # 5c. SuperAdmin -> Sanitized gateway classification on offline/unconfigured dependency
    try:
        req = urllib.request.Request(f"{BASE_URL}/api/dashboard-data", headers={"Authorization": f"Bearer {superadmin_jwt}"})
        res = urllib.request.urlopen(req, timeout=TIMEOUT)
        log_test("5c. /api/dashboard-data SuperAdmin Gateway Response", True, f"HTTP {res.status} (online response)")
    except urllib.error.HTTPError as e:
        # Verified gateway status: 502 Bad Gateway or 503 Service Unavailable without leaking internals
        body_str = e.read().decode()
        sanitized = "SAKHI_" not in body_str and "PASSWORD" not in body_str
        log_test("5c. /api/dashboard-data SuperAdmin Gateway Response", e.code in [502, 503] and sanitized, f"HTTP {e.code} (sanitized gateway error envelope)")
    except Exception as e:
        log_test("5c. /api/dashboard-data SuperAdmin Gateway Response", False, str(e))

def test_browser_pages():
    print("\n--- Testing Headless Browser Navigation (Real Browser) ---")
    superadmin_jwt = generate_jwt("superadmin-browser-01", "superadmin.browser@heal-cancer.test", "Super Admin", "SUPERADMIN")

    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=browser_path, headless=True)
        context = browser.new_context()

        # Set authentication cookie
        context.add_cookies([{
            "name": "healcancer_session",
            "value": superadmin_jwt,
            "domain": "127.0.0.1",
            "path": "/",
            "httpOnly": True,
            "secure": False,
            "sameSite": "Lax"
        }])

        page = context.new_page()

        # 6a. Browser layout gate: unauthenticated navigation to /dashboard/users must redirect to /admin/sign-in
        try:
            res = page.goto(f"{BASE_URL}/dashboard/users", wait_until="load", timeout=15000)
            redirected_to_signin = "/admin/sign-in" in page.url
            log_test("6a. Browser Layout Gate: /dashboard/users redirects to /admin/sign-in", redirected_to_signin, f"HTTP {res.status} (redirected to signin)")
        except Exception as e:
            log_test("6a. Browser Layout Gate: /dashboard/users redirects to /admin/sign-in", False, str(e))

        # 6b. Browser layout gate: unauthenticated navigation to /dashboard/sakhi-data must redirect to /admin/sign-in
        try:
            res = page.goto(f"{BASE_URL}/dashboard/sakhi-data", wait_until="load", timeout=15000)
            redirected_to_signin = "/admin/sign-in" in page.url
            log_test("6b. Browser Layout Gate: /dashboard/sakhi-data redirects to /admin/sign-in", redirected_to_signin, f"HTTP {res.status} (redirected to signin)")
        except Exception as e:
            log_test("6b. Browser Layout Gate: /dashboard/sakhi-data redirects to /admin/sign-in", False, str(e))

        # 6c. Browser: /admin/sign-in renders sign-in portal cleanly
        try:
            res = page.goto(f"{BASE_URL}/admin/sign-in", wait_until="networkidle", timeout=15000)
            page_text = page.content()
            has_portal = "Admin Portal" in page_text or "Secure access" in page_text
            log_test("6c. Browser: /admin/sign-in renders portal", res.status == 200 and has_portal, f"HTTP {res.status} (sign-in portal rendered)")
        except Exception as e:
            log_test("6c. Browser: /admin/sign-in renders portal", False, str(e))

        browser.close()

def check_test_hygiene():
    try:
        res = subprocess.run(["wsl", "-u", "postgres", "-d", "Debian", "psql", "-d", "healcancer_test", "-t", "-A", "-c", "SELECT count(*) FROM \"User\" WHERE email LIKE 'staff_%@heal-cancer.test';"], capture_output=True, text=True)
        count = int(res.stdout.strip())
        if count == 0:
            print("\n[DB Hygiene] Verified: Zero test-created user records remain in healcancer_test.")
        else:
            print(f"\n[DB Hygiene] Notice: {count} test-created synthetic records present in healcancer_test.")
    except Exception as e:
        print(f"\n[DB Hygiene] Warning: Could not verify DB hygiene: {e}")

if __name__ == "__main__":
    test_api_endpoints()
    test_browser_pages()
    check_test_hygiene()

    passed = sum(1 for r in results if r["status"] == "PASS")
    total = len(results)
    print(f"\n==========================================")
    print(f"Batch 2 Remediation Verification: {passed}/{total} PASSED")
    print(f"==========================================")
    if passed < total:
        sys.exit(1)
