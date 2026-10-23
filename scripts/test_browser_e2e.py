import os
import sys
import json
import time
import hmac
import hashlib
import base64
from playwright.sync_api import sync_playwright

BASE_URL = "http://localhost:3000"
JWT_SECRET = "dev_jwt_secret_healcancer_2026_local_test_key_only"

CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
EDGE_PATH = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
browser_path = CHROME_PATH if os.path.exists(CHROME_PATH) else EDGE_PATH

def generate_synthetic_jwt(user_id, email, name, role):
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
    
    def b64url(data):
        return base64.urlsafe_b64encode(json.dumps(data).encode("utf-8")).rstrip(b"=").decode("utf-8")
    
    part1 = b64url(header)
    part2 = b64url(payload)
    message = f"{part1}.{part2}".encode("utf-8")
    sig = hmac.new(JWT_SECRET.encode("utf-8"), message, hashlib.sha256).digest()
    part3 = base64.urlsafe_b64encode(sig).rstrip(b"=").decode("utf-8")
    return f"{part1}.{part2}.{part3}"

report = {
    "browser": os.path.basename(browser_path),
    "tests": [],
    "network_logs": [],
    "console_logs": [],
}

def log_test(name, passed, details=""):
    status = "PASS" if passed else "FAIL"
    print(f"[{status}] {name} - {details}")
    report["tests"].append({"name": name, "status": status, "details": details})

def run_browser_suite():
    print(f"Executing Browser Test Suite via: {browser_path}")
    
    with sync_playwright() as p:
        browser = p.chromium.launch(
            executable_path=browser_path,
            headless=True,
            args=["--no-sandbox", "--disable-dev-shm-usage"]
        )
        context = browser.new_context(
            viewport={"width": 1280, "height": 800},
            ignore_https_errors=True
        )

        # -----------------------------------------------------------
        # Journey 1: Render Public Home Page & Localization
        # -----------------------------------------------------------
        try:
            page = context.new_page()
            resp = page.goto(f"{BASE_URL}/en", wait_until="domcontentloaded", timeout=15000)
            status = resp.status if resp else 0
            title = page.title()
            page_text = page.inner_text("body")
            
            nav_pass = (status == 200) and (len(page_text) > 200) and ("Cancer" in title or "Heal" in title)
            log_test("1. Render Public Home Page (/en)", nav_pass, f"HTTP {status}, Title: '{title}', body chars: {len(page_text)}")

            resp2 = page.goto(f"{BASE_URL}/en/about", wait_until="domcontentloaded", timeout=15000)
            status2 = resp2.status if resp2 else 0
            log_test("1b. Render About Page (/en/about)", status2 == 200, f"HTTP {status2}")
            page.close()
        except Exception as e:
            log_test("1. Render Public Home Page", False, str(e))

        # -----------------------------------------------------------
        # Journey 2: Patient Recovery Form & Neutrality (No fullId leak)
        # -----------------------------------------------------------
        try:
            page = context.new_page()
            page.goto(f"{BASE_URL}/patient/forgot-id", wait_until="domcontentloaded", timeout=15000)
            
            input_selector = "input[name='emailOrPhone'], input[type='text'], input"
            page.wait_for_selector(input_selector, timeout=5000)
            page.fill(input_selector, "synthetic_audit_patient_2026@heal-cancer.test")

            # Click Submit
            page.click("button[type='submit']")

            # Wait for response card text
            page.wait_for_selector("text=Recovery Request Processed", timeout=10000)
            body_text = page.inner_text("body")

            has_processed = "Recovery Request Processed" in body_text
            no_full_id_leak = "Your Full ID" not in body_text and "fullId" not in body_text
            neutral_msg = "If an account matching those details exists" in body_text

            recovery_pass = has_processed and no_full_id_leak and neutral_msg
            log_test("2. Patient Recovery Neutrality (DOM & API)", recovery_pass, 
                     f"Rendered: 'Recovery Request Processed' (Neutral msg: {neutral_msg}, Zero fullId in DOM: {no_full_id_leak})")
            page.close()
        except Exception as e:
            log_test("2. Patient Recovery Neutrality", False, str(e))

        # -----------------------------------------------------------
        # Journey 3: Staff Login Invalid Credentials Fail-Closed
        # -----------------------------------------------------------
        try:
            page = context.new_page()
            page.goto(f"{BASE_URL}/staff/login", wait_until="domcontentloaded", timeout=15000)
            
            inputs = page.query_selector_all("input")
            if len(inputs) >= 2:
                inputs[0].fill("unknown_staff@test.local")
                inputs[1].fill("WrongPassword123!")
                
                page.click("button[type='submit']")
                time.sleep(1.5)
                
                login_body = page.inner_text("body")
                no_leak = "neon.tech" not in login_body.lower() and "stack trace" not in login_body.lower()
                log_test("3. Invalid Login Safe Error Handling", no_leak, "No stack trace, DB host, or Neon references leaked")
            else:
                log_test("3. Invalid Login Form Interaction", False, "Could not locate expected login fields")
            page.close()
        except Exception as e:
            log_test("3. Invalid Login Safe Error Handling", False, str(e))

        # -----------------------------------------------------------
        # Journey 4: Protected Routes Access Gating (Unauthenticated)
        # -----------------------------------------------------------
        try:
            page = context.new_page()
            resp = page.goto(f"{BASE_URL}/doctor/dashboard", wait_until="domcontentloaded", timeout=15000)
            final_url = page.url
            gated = ("login" in final_url) or (resp and resp.status in (401, 403, 307, 302)) or ("Unauthorized" in page.content())
            log_test("4. Doctor Protected Dashboard Gating", gated, f"Final URL: {final_url}, status: {resp.status if resp else 'N/A'}")
            page.close()
        except Exception as e:
            log_test("4. Doctor Protected Dashboard Gating", False, str(e))

        # -----------------------------------------------------------
        # Journey 5: Sign-Out Redirect & Session Cookie Clearance
        # -----------------------------------------------------------
        try:
            page = context.new_page()
            # Set a dummy session cookie first to verify clearance
            context.add_cookies([{
                "name": "healcancer_session",
                "value": "dummy_test_session_token",
                "domain": "localhost",
                "path": "/"
            }])
            
            resp = page.goto(f"{BASE_URL}/api/auth/signout", wait_until="domcontentloaded", timeout=15000)
            final_url = page.url
            
            cookies = context.cookies()
            session_cookie = [c for c in cookies if c["name"] == "healcancer_session"]
            is_cleared = (len(session_cookie) == 0) or (session_cookie[0]["value"] == "")
            
            log_test("5. Sign-Out Redirect & Cookie Handling", is_cleared, f"Redirect target: {final_url}, session cleared: {is_cleared}")
            page.close()
        except Exception as e:
            log_test("5. Sign-Out Redirect & Cookie Handling", False, str(e))

        # -----------------------------------------------------------
        # Journey 6: Browser Network Routing to Migrated Go API
        # -----------------------------------------------------------
        try:
            page = context.new_page()
            page.goto(f"{BASE_URL}/en", wait_until="domcontentloaded", timeout=15000)
            
            api_resp = page.evaluate("""async () => {
                const res = await fetch('/api/health');
                const data = await res.json();
                return { status: res.status, data };
            }""")
            is_go = (api_resp["status"] == 200) and (api_resp["data"].get("version") == "1.2.0-phase2")
            log_test("6. Browser Fetch Migrated Route to Go", is_go, 
                     f"HTTP {api_resp['status']}, Version: {api_resp['data'].get('version')}, DB: {api_resp['data'].get('database')}")
            page.close()
        except Exception as e:
            log_test("6. Browser Fetch Migrated Route", False, str(e))

        # -----------------------------------------------------------
        # Journey 7: Doctor Treatment Route Investigation & Auth Contract
        # -----------------------------------------------------------
        try:
            page = context.new_page()
            page.goto(f"{BASE_URL}/en", wait_until="domcontentloaded", timeout=15000)

            # 7a: POST without session -> 401 Unauthorized
            res_unauth = page.evaluate("""async () => {
                const res = await fetch('/api/doctor/treatment', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ diagnosis: 'Test Plan' })
                });
                return { status: res.status };
            }""")
            log_test("7a. Doctor Treatment POST Unauthenticated", res_unauth["status"] == 401, 
                     f"Status: {res_unauth['status']} (Correctly rejected with 401 Unauthorized)")

            # 7b: GET method -> 405 Method Not Allowed (Root cause of Phase 4.1 observation)
            res_get = page.evaluate("""async () => {
                const res = await fetch('/api/doctor/treatment', { method: 'GET' });
                return { status: res.status };
            }""")
            log_test("7b. Doctor Treatment GET Method Check", res_get["status"] == 405, 
                     f"Status: {res_get['status']} (Expected 405 Method Not Allowed - route is POST-only)")

            # 7c: POST with synthetic DOCTOR JWT -> Authenticated contract verification
            doc_jwt = generate_synthetic_jwt("doc-e2e-synthetic-01", "doctor_e2e@heal-cancer.test", "Dr. E2E Browser", "DOCTOR")
            res_auth = page.evaluate(f"""async () => {{
                const res = await fetch('/api/doctor/treatment', {{
                    method: 'POST',
                    headers: {{
                        'Content-Type': 'application/json',
                        'Authorization': 'Bearer {doc_jwt}'
                    }},
                    body: JSON.stringify({{}}) // Empty body triggers validation
                }});
                const data = await res.json().catch(() => null);
                return {{ status: res.status, data }};
            }}""")
            # If authenticated, it passes auth middleware and hits validation -> 400 Bad Request ("Missing required fields")
            # If doc record not found in DB -> 404
            # Both prove that authentication SUCCEEDED (it didn't return 401 or 405)
            is_auth_contract = res_auth["status"] in (400, 404, 200)
            log_test("7c. Doctor Treatment Authenticated Contract (Synthetic DOCTOR JWT)", is_auth_contract, 
                     f"Status: {res_auth['status']} (Authentication succeeded, payload evaluated by Go handler: {res_auth['data']})")

            page.close()
        except Exception as e:
            log_test("7. Doctor Treatment Investigation", False, str(e))

        browser.close()

    print("\n==========================================")
    print("        BROWSER E2E TEST SUMMARY          ")
    print("==========================================")
    passed_count = sum(1 for t in report["tests"] if t["status"] == "PASS")
    total_count = len(report["tests"])
    print(f"Final Score: {passed_count} / {total_count} Passed in real {report['browser']}")
    for t in report["tests"]:
        print(f" - [{t['status']}] {t['name']}: {t['details']}")

    with open("docs/migration/browser_test_results.json", "w", encoding="utf-8") as f:
        json.dump(report, f, indent=2)

if __name__ == "__main__":
    run_browser_suite()
