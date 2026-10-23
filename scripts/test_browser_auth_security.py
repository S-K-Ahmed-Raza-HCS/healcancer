import os
import sys
import json
import time
import uuid
import subprocess
from playwright.sync_api import sync_playwright

CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
EDGE_PATH = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
browser_path = CHROME_PATH if os.path.exists(CHROME_PATH) else EDGE_PATH
BASE_URL = "http://127.0.0.1:3000"

results = []

def log_test(name, passed, details=""):
    status = "PASS" if passed else "FAIL"
    print(f"[{status}] {name} - {details}")
    results.append({"name": name, "status": status, "details": details})

def seed_synthetic_doctor():
    suffix = uuid.uuid4().hex[:8]
    patient_id = f"pat_sec_{suffix}"
    history_id = f"hist_sec_{suffix}"
    risk_id = f"risk_sec_{suffix}"
    doctor_user_id = f"doc_sec_{suffix}"
    doctor_email = f"doctor.sec.{suffix}@heal-cancer.test"
    doctor_password = "DoctorSecurePass123!"
    # Real Argon2id hash for 'DoctorSecurePass123!'
    # Generated via node argon2: $argon2id$v=19$m=65536,t=3,p=4$...
    argon_hash = subprocess.run(
        ["node", "-e", f"require('argon2').hash('{doctor_password}').then(console.log)"],
        capture_output=True, text=True, check=True
    ).stdout.strip()

    sql = f"""
    \\set ON_ERROR_STOP on
    INSERT INTO "Patient" ("id", "patientId", "name", "password", "createdAt", "updatedAt") 
    VALUES ('{patient_id}', 'P-SEC-{suffix.upper()}', 'Synthetic Security Patient', '$2a$10$synthetic_bcrypt_hash', NOW(), NOW());

    INSERT INTO "PatientHistory" ("id", "patientId", "submissionType", "patientName", "age", "gender", "status", "ocrRawExtractedText", "createdAt", "updatedAt")
    VALUES ('{history_id}', '{patient_id}', 'prescription_upload', 'Synthetic Security Patient', 48, 'Female', 'pending', 'Clinical OCR diagnostic notes for security test', NOW(), NOW());

    INSERT INTO "RiskAssessment" ("id", "name", "age", "phone", "gender", "answers", "bucket", "score", "reasons", "recommendedAction", "status", "createdAt", "updatedAt")
    VALUES ('{risk_id}', 'Synthetic Security Patient', 48, '+919876543210', 'WOMEN', '{{"q1": true}}', 'HIGH', 9, '["High clinical risk"]', 'Immediate Consultation', 2, NOW(), NOW());

    INSERT INTO "User" ("id", "email", "password", "firstName", "lastName", "role", "qualification", "experience", "mustChangePassword", "createdAt", "updatedAt")
    VALUES ('{doctor_user_id}', '{doctor_email}', '{argon_hash}', 'Dr. Elena', 'Rostova', 'DOCTOR', 'MD Surgical Oncology', 14, false, NOW(), NOW());

    INSERT INTO "Doctor" ("id", "name", "email", "qualification", "experience", "password", "mustChangePassword", "role", "createdAt", "updatedAt")
    VALUES ('{doctor_user_id}', 'Dr. Elena Rostova', '{doctor_email}', 'MD Surgical Oncology', 14, '{argon_hash}', false, 'DOCTOR', NOW(), NOW());
    """
    res = subprocess.run(["wsl", "-u", "postgres", "-d", "Debian", "psql", "-d", "healcancer_test"], input=sql, text=True, capture_output=True)
    if res.returncode != 0:
        raise RuntimeError(f"Seed error: {res.stderr}")
    return {
        "patient_id": patient_id,
        "history_id": history_id,
        "risk_id": risk_id,
        "doctor_user_id": doctor_user_id,
        "doctor_email": doctor_email,
        "doctor_password": doctor_password
    }

def cleanup_synthetic_doctor(data):
    try:
        p_id = data["patient_id"]
        h_id = data["history_id"]
        r_id = data["risk_id"]
        d_id = data["doctor_user_id"]
        sql = f"""
        DELETE FROM "TreatmentPlan" WHERE "patientHistoryId" = '{h_id}';
        DELETE FROM "PatientHistory" WHERE "id" = '{h_id}';
        DELETE FROM "Patient" WHERE "id" = '{p_id}';
        DELETE FROM "RiskAssessment" WHERE "id" = '{r_id}';
        DELETE FROM "Doctor" WHERE "id" = '{d_id}';
        DELETE FROM "User" WHERE "id" = '{d_id}';
        """
        subprocess.run(["wsl", "-u", "postgres", "-d", "Debian", "psql", "-d", "healcancer_test"], input=sql, text=True, capture_output=True)
    except Exception as e:
        print(f"Warning during cleanup: {e}")

def run_browser_verification(fixtures):
    print("\n=======================================================")
    print("  PHASE 4.6.1 REAL BROWSER AUTHENTICATION & SECURITY   ")
    print("=======================================================\n")

    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=browser_path, headless=True)
        context = browser.new_context()
        page = context.new_page()

        # 1. Login page loads
        try:
            res = page.goto(f"{BASE_URL}/staff/login", wait_until="networkidle", timeout=15000)
            page_text = page.content()
            has_elements = "Staff Portal" in page_text and page.locator("input#email").is_visible() and page.locator("input#password").is_visible()
            log_test("1. Login page loads cleanly", res.status == 200 and has_elements, f"HTTP {res.status} (Staff Portal rendered)")
        except Exception as e:
            log_test("1. Login page loads cleanly", False, str(e))

        # 2. Invalid credentials rejected
        try:
            page.fill("input#email", fixtures["doctor_email"])
            page.fill("input#password", "CompletelyWrongPassword999!")
            page.click("button[type='submit']")
            page.wait_for_timeout(2000)

            error_visible = page.locator("[role='alert']").filter(has_text="Invalid email or password").is_visible()
            still_on_login = "/staff/login" in page.url
            cookies = context.cookies()
            has_session = any(c["name"] == "healcancer_session" for c in cookies)
            log_test("2. Invalid credentials rejected", error_visible and still_on_login and not has_session, f"URL: {page.url}, error banner displayed, no session")
        except Exception as e:
            log_test("2. Invalid credentials rejected", False, str(e))

        # 3. Valid credentials authenticate
        try:
            page.fill("input#email", fixtures["doctor_email"])
            page.fill("input#password", fixtures["doctor_password"])
            page.click("button[type='submit']")

            # Wait for redirect to doctor dashboard
            page.wait_for_url("**/doctor/dashboard", timeout=15000)
            cookies = context.cookies()
            has_session = any(c["name"] == "healcancer_session" for c in cookies)
            on_dashboard = "/doctor/dashboard" in page.url
            log_test("3. Valid credentials authenticate & redirect", on_dashboard and has_session, f"URL: {page.url}, healcancer_session present")
        except Exception as e:
            log_test("3. Valid credentials authenticate & redirect", False, str(e))

        # 4. Doctor dashboard loads live API data
        try:
            # Wait for API fetch to populate doctor profile and tables
            page.wait_for_selector("text=Dr. Elena Rostova", timeout=10000)
            content = page.content()
            has_doctor = "Dr. Elena Rostova" in content or "MD Surgical Oncology" in content
            has_cases = "Recent Consultations" in content or "Synthetic Security Patient" in content
            has_signout = page.locator("button:has-text('Sign Out')").is_visible()
            log_test("4. Doctor dashboard loads live API data", has_doctor and has_cases and has_signout, "Doctor profile & patient records rendered")
        except Exception as e:
            log_test("4. Doctor dashboard loads live API data", False, str(e))

        # 5. Refresh preserves authentication state
        try:
            page.reload(wait_until="networkidle")
            page.wait_for_selector("text=Dr. Elena Rostova", timeout=10000)
            content = page.content()
            has_doctor = "Dr. Elena Rostova" in content
            still_on_dash = "/doctor/dashboard" in page.url
            log_test("5. Page refresh preserves authentication", still_on_dash and has_doctor, f"URL: {page.url}, session preserved after reload")
        except Exception as e:
            log_test("5. Page refresh preserves authentication", False, str(e))

        # 6. Logout clears authentication
        try:
            page.click("button:has-text('Sign Out')")
            page.wait_for_url("**/staff/login", timeout=10000)
            page.wait_for_timeout(1000)
            cookies = context.cookies()
            has_session = any(c["name"] == "healcancer_session" and c["value"] != "" for c in cookies)
            on_login = "/staff/login" in page.url
            log_test("6. Logout clears authentication & redirects", on_login and not has_session, f"URL: {page.url}, healcancer_session cleared")
        except Exception as e:
            log_test("6. Logout clears authentication & redirects", False, str(e))

        # 7. Post-logout protected access blocked
        for path in ["/doctor/dashboard", f"/doctor/treatment/{fixtures['history_id']}", f"/doctor/prescription/{fixtures['risk_id']}"]:
            try:
                page.goto(f"{BASE_URL}{path}", wait_until="load", timeout=10000)
                final_url = page.url
                blocked = "/staff/login" in final_url or final_url.rstrip("/") in [BASE_URL, f"{BASE_URL}/en"]
                content = page.content()
                no_leak = "Dr. Elena Rostova" not in content and "Create Treatment Plan" not in content
                log_test(f"7. Post-logout access blocked: {path}", blocked and no_leak, f"Redirected to: {final_url}, zero protected data leaked")
            except Exception as e:
                log_test(f"7. Post-logout access blocked: {path}", False, str(e))

        browser.close()

def check_test_hygiene():
    try:
        res = subprocess.run(["wsl", "-u", "postgres", "-d", "Debian", "psql", "-d", "healcancer_test", "-t", "-A", "-c", "SELECT count(*) FROM \"Patient\" WHERE id LIKE 'pat_sec_%';"], capture_output=True, text=True)
        count = int(res.stdout.strip())
        if count == 0:
            print("\n[DB Hygiene] Verified: Zero test-created patient/doctor records remain in healcancer_test.")
        else:
            print(f"\n[DB Hygiene] Notice: {count} test-created records present in healcancer_test.")
    except Exception as e:
        print(f"\n[DB Hygiene] Warning: Could not verify DB hygiene: {e}")

if __name__ == "__main__":
    fixtures = seed_synthetic_doctor()
    try:
        run_browser_verification(fixtures)
    finally:
        cleanup_synthetic_doctor(fixtures)
    check_test_hygiene()

    passed = sum(1 for r in results if r["status"] == "PASS")
    total = len(results)
    print("\n=======================================================")
    print(f"Browser Verification Summary: {passed}/{total} Passed")
    print("=======================================================\n")
    if passed < total:
        sys.exit(1)
