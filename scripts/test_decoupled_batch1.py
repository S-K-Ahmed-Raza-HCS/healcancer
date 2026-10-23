import os
import sys
import json
import time
import hmac
import hashlib
import base64
import urllib.request
import urllib.error
from playwright.sync_api import sync_playwright

BASE_URL = "http://localhost:3000"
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
    admin_jwt = generate_jwt("admin-test-01", "admin@heal-cancer.test", "Admin User", "ADMIN")
    patient_jwt = generate_jwt("patient-test-01", "patient@heal-cancer.test", "Patient User", "PATIENT")

    # 1. /api/dashboard/contacts
    # 1a: Unauthenticated -> 401
    try:
        urllib.request.urlopen(f"{BASE_URL}/api/dashboard/contacts", timeout=5)
        log_test("1a. /api/dashboard/contacts Unauthenticated Rejection", False, "Expected 401")
    except urllib.error.HTTPError as e:
        log_test("1a. /api/dashboard/contacts Unauthenticated Rejection", e.code == 401, f"HTTP {e.code}")

    # 1b: Patient Role -> 403
    req = urllib.request.Request(f"{BASE_URL}/api/dashboard/contacts", headers={"Authorization": f"Bearer {patient_jwt}"})
    try:
        urllib.request.urlopen(req, timeout=5)
        log_test("1b. /api/dashboard/contacts Non-Admin Role Rejection", False, "Expected 403")
    except urllib.error.HTTPError as e:
        log_test("1b. /api/dashboard/contacts Non-Admin Role Rejection", e.code == 403, f"HTTP {e.code}")

    # 1c: Admin Role -> 200 list
    req = urllib.request.Request(f"{BASE_URL}/api/dashboard/contacts", headers={"Authorization": f"Bearer {admin_jwt}"})
    try:
        resp = urllib.request.urlopen(req, timeout=5)
        data = json.loads(resp.read().decode("utf-8"))
        is_list = isinstance(data, list)
        log_test("1c. /api/dashboard/contacts Admin Access Success", resp.status == 200 and is_list, f"HTTP {resp.status} (list schema valid)")
    except Exception as e:
        log_test("1c. /api/dashboard/contacts Admin Access Success", False, str(e))

    # 2. /api/dashboard/stats
    # 2a: Unauthenticated -> 401
    try:
        urllib.request.urlopen(f"{BASE_URL}/api/dashboard/stats", timeout=5)
        log_test("2a. /api/dashboard/stats Unauthenticated Rejection", False, "Expected 401")
    except urllib.error.HTTPError as e:
        log_test("2a. /api/dashboard/stats Unauthenticated Rejection", e.code == 401, f"HTTP {e.code}")

    # 2b: Admin Role -> 200 stats
    req = urllib.request.Request(f"{BASE_URL}/api/dashboard/stats", headers={"Authorization": f"Bearer {admin_jwt}"})
    try:
        resp = urllib.request.urlopen(req, timeout=5)
        data = json.loads(resp.read().decode("utf-8"))
        has_keys = "userCount" in data and "recordCount" in data and "inquiryCount" in data
        log_test("2b. /api/dashboard/stats Admin Access Success", resp.status == 200 and has_keys, f"HTTP {resp.status} (stats schema valid)")
    except Exception as e:
        log_test("2b. /api/dashboard/stats Admin Access Success", False, str(e))

    # 3. /api/data
    # 3a: Unauthenticated -> 401
    try:
        urllib.request.urlopen(f"{BASE_URL}/api/data", timeout=5)
        log_test("3a. /api/data Unauthenticated Rejection", False, "Expected 401")
    except urllib.error.HTTPError as e:
        log_test("3a. /api/data Unauthenticated Rejection", e.code == 401, f"HTTP {e.code}")

    # 3b: Authenticated -> 200 records
    req = urllib.request.Request(f"{BASE_URL}/api/data", headers={"Authorization": f"Bearer {admin_jwt}"})
    try:
        resp = urllib.request.urlopen(req, timeout=5)
        data = json.loads(resp.read().decode("utf-8"))
        is_list = isinstance(data, list)
        log_test("3b. /api/data Authenticated Access Success", resp.status == 200 and is_list, f"HTTP {resp.status} (list schema valid)")
    except Exception as e:
        log_test("3b. /api/data Authenticated Access Success", False, str(e))

def test_browser_pages():
    print(f"\nTesting Browser Pages via Chrome ({browser_path})...")
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=browser_path, headless=True)
        context = browser.new_context()

        # Journey A: Load /dashboard/contacts in browser
        try:
            page = context.new_page()
            resp = page.goto(f"{BASE_URL}/dashboard/contacts", wait_until="domcontentloaded", timeout=15000)
            page_text = page.inner_text("body")
            # Page should render Contact Inquiries header or table or access-denied/login
            rendered = ("Contact Inquiries" in page_text) or ("sign-in" in page.url) or ("Access Denied" in page_text)
            log_test("4a. Browser Render /dashboard/contacts", rendered, f"URL: {page.url}, title: '{page.title()}'")
            page.close()
        except Exception as e:
            log_test("4a. Browser Render /dashboard/contacts", False, str(e))

        # Journey B: Load /dashboard/data in browser
        try:
            page = context.new_page()
            resp = page.goto(f"{BASE_URL}/dashboard/data", wait_until="domcontentloaded", timeout=15000)
            page_text = page.inner_text("body")
            rendered = ("Database Records" in page_text) or ("sign-in" in page.url) or ("Access Denied" in page_text)
            log_test("4b. Browser Render /dashboard/data", rendered, f"URL: {page.url}, title: '{page.title()}'")
            page.close()
        except Exception as e:
            log_test("4b. Browser Render /dashboard/data", False, str(e))

        # Journey C: Load /dashboard in browser
        try:
            page = context.new_page()
            resp = page.goto(f"{BASE_URL}/dashboard", wait_until="domcontentloaded", timeout=15000)
            page_text = page.inner_text("body")
            rendered = ("Administrative Overview" in page_text) or ("sign-in" in page.url) or ("Access Denied" in page_text) or ("Dashboard" in page_text)
            log_test("4c. Browser Render /dashboard", rendered, f"URL: {page.url}, title: '{page.title()}'")
            page.close()
        except Exception as e:
            log_test("4c. Browser Render /dashboard", False, str(e))

        browser.close()

if __name__ == "__main__":
    print("\n=======================================================")
    print("  PHASE 4.4 BATCH 1 DECOUPLING TEST SUITE             ")
    print("=======================================================\n")
    test_api_endpoints()
    test_browser_pages()

    print("\n=======================================================")
    passed = sum(1 for r in results if r["status"] == "PASS")
    total = len(results)
    print(f"Total Results: {passed} / {total} Passed")
    print("=======================================================")

    with open("docs/migration/decoupled_batch1_results.json", "w", encoding="utf-8") as f:
        json.dump({"total": total, "passed": passed, "results": results}, f, indent=2)

    if passed != total:
        sys.exit(1)
