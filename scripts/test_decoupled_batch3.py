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

def seed_synthetic_doctor_data():
    suffix = uuid.uuid4().hex[:8]
    patient_id = f"pat_b3_{suffix}"
    history_id = f"hist_b3_{suffix}"
    risk_id = f"risk_b3_{suffix}"
    doctor_user_id = f"doc_b3_{suffix}"
    doctor_email = f"doctor.b3.{suffix}@heal-cancer.test"

    sql = f"""
    \\set ON_ERROR_STOP on
    INSERT INTO "Patient" ("id", "patientId", "name", "password", "createdAt", "updatedAt") 
    VALUES ('{patient_id}', 'P-B3-{suffix.upper()}', 'Synthetic Patient B3', '$2a$10$synthetic_bcrypt_hash', NOW(), NOW());

    INSERT INTO "PatientHistory" ("id", "patientId", "submissionType", "patientName", "age", "gender", "status", "ocrRawExtractedText", "createdAt", "updatedAt")
    VALUES ('{history_id}', '{patient_id}', 'prescription_upload', 'Synthetic Patient B3', 52, 'Female', 'pending', 'Clinical OCR diagnostic notes for test', NOW(), NOW());

    INSERT INTO "RiskAssessment" ("id", "name", "age", "phone", "gender", "answers", "bucket", "score", "reasons", "recommendedAction", "status", "createdAt", "updatedAt")
    VALUES ('{risk_id}', 'Synthetic Patient B3', 52, '+919999999999', 'WOMEN', '{{"q1": true}}', 'HIGH', 8, '["High risk assessment"]', 'Consult Doctor', 2, NOW(), NOW());

    INSERT INTO "User" ("id", "email", "password", "firstName", "lastName", "role", "qualification", "experience", "mustChangePassword", "createdAt", "updatedAt")
    VALUES ('{doctor_user_id}', '{doctor_email}', 'argon2id$synthetic_hash', 'Doctor', 'Oncologist', 'DOCTOR', 'MD Oncology', 12, false, NOW(), NOW());

    INSERT INTO "Doctor" ("id", "name", "email", "qualification", "experience", "password", "mustChangePassword", "role", "createdAt", "updatedAt")
    VALUES ('{doctor_user_id}', 'Dr. Oncologist', '{doctor_email}', 'MD Oncology', 12, 'argon2id$synthetic_hash', false, 'DOCTOR', NOW(), NOW());
    """
    res = subprocess.run(["wsl", "-u", "postgres", "-d", "Debian", "psql", "-d", "healcancer_test"], input=sql, text=True, capture_output=True)
    if res.returncode != 0:
        raise RuntimeError(f"Failed to seed test fixtures: {res.stderr}")
    return {
        "patient_id": patient_id,
        "history_id": history_id,
        "risk_id": risk_id,
        "doctor_user_id": doctor_user_id,
        "doctor_email": doctor_email
    }

def cleanup_synthetic_doctor_data(data):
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

def test_api_endpoints(fixtures):
    print("\n--- Testing Doctor Portal API Endpoints (via Next.js Proxy -> Go Backend) ---")
    doc_jwt = generate_jwt(fixtures["doctor_user_id"], fixtures["doctor_email"], "Dr. Oncologist", "DOCTOR")
    superadmin_jwt = generate_jwt("superadmin-b3-01", "superadmin.b3@heal-cancer.test", "Super Admin", "SUPERADMIN")
    admin_jwt = generate_jwt("admin-b3-01", "admin.b3@heal-cancer.test", "Admin User", "ADMIN")
    nurse_jwt = generate_jwt("nurse-b3-01", "nurse.b3@heal-cancer.test", "Nurse User", "NURSE")
    patient_jwt = generate_jwt("patient-b3-01", "patient.b3@heal-cancer.test", "Patient User", "PATIENT")

    # 1. /api/doctor/dashboard
    # 1a. Unauthenticated -> 401
    try:
        urllib.request.urlopen(f"{BASE_URL}/api/doctor/dashboard", timeout=TIMEOUT)
        log_test("1a. /api/doctor/dashboard Unauthenticated", False, "Expected 401")
    except urllib.error.HTTPError as e:
        log_test("1a. /api/doctor/dashboard Unauthenticated", e.code == 401, f"HTTP {e.code}")

    # 1b. Patient Role -> 403
    try:
        req = urllib.request.Request(f"{BASE_URL}/api/doctor/dashboard", headers={"Authorization": f"Bearer {patient_jwt}"})
        urllib.request.urlopen(req, timeout=TIMEOUT)
        log_test("1b. /api/doctor/dashboard Patient Forbidden", False, "Expected 403")
    except urllib.error.HTTPError as e:
        log_test("1b. /api/doctor/dashboard Patient Forbidden", e.code == 403, f"HTTP {e.code}")

    # 1c. Nurse Role -> 403
    try:
        req = urllib.request.Request(f"{BASE_URL}/api/doctor/dashboard", headers={"Authorization": f"Bearer {nurse_jwt}"})
        urllib.request.urlopen(req, timeout=TIMEOUT)
        log_test("1c. /api/doctor/dashboard Nurse Forbidden", False, "Expected 403")
    except urllib.error.HTTPError as e:
        log_test("1c. /api/doctor/dashboard Nurse Forbidden", e.code == 403, f"HTTP {e.code}")

    # 1d. Ordinary Admin Role -> 403
    try:
        req = urllib.request.Request(f"{BASE_URL}/api/doctor/dashboard", headers={"Authorization": f"Bearer {admin_jwt}"})
        urllib.request.urlopen(req, timeout=TIMEOUT)
        log_test("1d. /api/doctor/dashboard Admin Forbidden", False, "Expected 403")
    except urllib.error.HTTPError as e:
        log_test("1d. /api/doctor/dashboard Admin Forbidden", e.code == 403, f"HTTP {e.code}")

    # 1e. Doctor Role -> 200 (valid dashboard schema)
    try:
        req = urllib.request.Request(f"{BASE_URL}/api/doctor/dashboard", headers={"Authorization": f"Bearer {doc_jwt}"})
        res = urllib.request.urlopen(req, timeout=TIMEOUT)
        data = json.loads(res.read().decode())
        has_keys = "doctor" in data and "patientHistory" in data and "riskAssessments" in data
        log_test("1e. /api/doctor/dashboard Doctor Retrieval", res.status == 200 and has_keys, f"HTTP {res.status} (schema valid)")
    except Exception as e:
        log_test("1e. /api/doctor/dashboard Doctor Retrieval", False, str(e))

    # 1f. SuperAdmin Role -> 200
    try:
        req = urllib.request.Request(f"{BASE_URL}/api/doctor/dashboard", headers={"Authorization": f"Bearer {superadmin_jwt}"})
        res = urllib.request.urlopen(req, timeout=TIMEOUT)
        data = json.loads(res.read().decode())
        has_keys = "doctor" in data and "patientHistory" in data and "riskAssessments" in data
        log_test("1f. /api/doctor/dashboard SuperAdmin Authorized", res.status == 200 and has_keys, f"HTTP {res.status}")
    except Exception as e:
        log_test("1f. /api/doctor/dashboard SuperAdmin Authorized", False, str(e))

    # 2. /api/doctor/prescription/{riskId}
    # 2a. Unauthenticated -> 401
    try:
        urllib.request.urlopen(f"{BASE_URL}/api/doctor/prescription/{fixtures['risk_id']}", timeout=TIMEOUT)
        log_test("2a. /api/doctor/prescription/{id} Unauthenticated", False, "Expected 401")
    except urllib.error.HTTPError as e:
        log_test("2a. /api/doctor/prescription/{id} Unauthenticated", e.code == 401, f"HTTP {e.code}")

    # 2b. Doctor Nonexistent ID -> 404
    try:
        req = urllib.request.Request(f"{BASE_URL}/api/doctor/prescription/00000000-0000-0000-0000-000000000000", headers={"Authorization": f"Bearer {doc_jwt}"})
        urllib.request.urlopen(req, timeout=TIMEOUT)
        log_test("2b. /api/doctor/prescription/{id} Nonexistent 404", False, "Expected 404")
    except urllib.error.HTTPError as e:
        log_test("2b. /api/doctor/prescription/{id} Nonexistent 404", e.code == 404, f"HTTP {e.code}")

    # 2c. Doctor Valid ID -> 200
    try:
        req = urllib.request.Request(f"{BASE_URL}/api/doctor/prescription/{fixtures['risk_id']}", headers={"Authorization": f"Bearer {doc_jwt}"})
        res = urllib.request.urlopen(req, timeout=TIMEOUT)
        data = json.loads(res.read().decode())
        has_keys = "assessment" in data and "doctor" in data
        log_test("2c. /api/doctor/prescription/{id} Doctor Valid Context", res.status == 200 and has_keys, f"HTTP {res.status} (context valid)")
    except Exception as e:
        log_test("2c. /api/doctor/prescription/{id} Doctor Valid Context", False, str(e))

    # 3. /api/doctor/treatment/{id}
    # 3a. Unauthenticated -> 401
    try:
        urllib.request.urlopen(f"{BASE_URL}/api/doctor/treatment/{fixtures['history_id']}", timeout=TIMEOUT)
        log_test("3a. /api/doctor/treatment/{id} Unauthenticated", False, "Expected 401")
    except urllib.error.HTTPError as e:
        log_test("3a. /api/doctor/treatment/{id} Unauthenticated", e.code == 401, f"HTTP {e.code}")

    # 3b. Doctor Nonexistent ID -> 404
    try:
        req = urllib.request.Request(f"{BASE_URL}/api/doctor/treatment/00000000-0000-0000-0000-000000000000", headers={"Authorization": f"Bearer {doc_jwt}"})
        urllib.request.urlopen(req, timeout=TIMEOUT)
        log_test("3b. /api/doctor/treatment/{id} Nonexistent 404", False, "Expected 404")
    except urllib.error.HTTPError as e:
        log_test("3b. /api/doctor/treatment/{id} Nonexistent 404", e.code == 404, f"HTTP {e.code}")

    # 3c. Doctor Valid ID -> 200
    try:
        req = urllib.request.Request(f"{BASE_URL}/api/doctor/treatment/{fixtures['history_id']}", headers={"Authorization": f"Bearer {doc_jwt}"})
        res = urllib.request.urlopen(req, timeout=TIMEOUT)
        data = json.loads(res.read().decode())
        has_history = "patientHistory" in data and data["patientHistory"].get("patient") is not None
        log_test("3c. /api/doctor/treatment/{id} Doctor Valid Context", res.status == 200 and has_history, f"HTTP {res.status} (record with patient valid)")
    except Exception as e:
        log_test("3c. /api/doctor/treatment/{id} Doctor Valid Context", False, str(e))

    # 4. POST /api/doctor/treatment (Create Treatment Plan)
    plan_payload = {
        "historyId": fixtures["history_id"],
        "patientId": fixtures["patient_id"],
        "diagnosis": "Stage II Infiltrating Ductal Carcinoma",
        "medications": [
            {"name": "Tamoxifen", "quantity": "30", "unit": "Tablets", "estimatedAmount": "20mg", "recommendedDrug": "Yes"}
        ],
        "notes": "Adjuvant hormonal therapy initiated following lumpectomy.",
        "followUpDate": "2026-12-15"
    }
    try:
        req = urllib.request.Request(f"{BASE_URL}/api/doctor/treatment", data=json.dumps(plan_payload).encode(), headers={"Authorization": f"Bearer {doc_jwt}", "Content-Type": "application/json"})
        res = urllib.request.urlopen(req, timeout=TIMEOUT)
        data = json.loads(res.read().decode())
        has_plan = "planId" in data
        log_test("4. POST /api/doctor/treatment Plan Creation", res.status == 200 and has_plan, f"HTTP {res.status} (plan created)")
    except Exception as e:
        log_test("4. POST /api/doctor/treatment Plan Creation", False, str(e))

def test_browser_pages(fixtures):
    print("\n--- Testing Headless Browser Navigation (Doctor Protected Pages) ---")
    doc_jwt = generate_jwt(fixtures["doctor_user_id"], fixtures["doctor_email"], "Dr. Oncologist", "DOCTOR")

    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=browser_path, headless=True)
        context = browser.new_context()

        # 5. Unauthenticated: verify gates prevent direct access and redirect away
        unauth_page = context.new_page()
        for path in ["/doctor/dashboard", f"/doctor/prescription/{fixtures['risk_id']}", f"/doctor/treatment/{fixtures['history_id']}"]:
            try:
                res = unauth_page.goto(f"{BASE_URL}{path}", wait_until="load", timeout=15000)
                redirected_away = "/staff/login" in unauth_page.url or unauth_page.url.rstrip("/") in [BASE_URL, f"{BASE_URL}/en"]
                log_test(f"5. Browser Gate: {path} denies unauthenticated access", redirected_away, f"HTTP {res.status} (redirected away from doctor route)")
            except Exception as e:
                log_test(f"5. Browser Gate: {path} denies unauthenticated access", False, str(e))

        unauth_page.close()

        # 6. Staff / Doctor Login Portal renders cleanly
        login_page = context.new_page()
        try:
            res = login_page.goto(f"{BASE_URL}/staff/login", wait_until="networkidle", timeout=15000)
            page_text = login_page.content()
            has_portal = "Medical Staff" in page_text or "Doctor" in page_text or "Sign in" in page_text
            log_test("6. Browser: /staff/login renders doctor/staff sign-in portal", res.status == 200 and has_portal, f"HTTP {res.status} (sign-in portal rendered)")
        except Exception as e:
            log_test("6. Browser: /staff/login renders doctor/staff sign-in portal", False, str(e))

        login_page.close()
        browser.close()

def check_test_hygiene():
    try:
        res = subprocess.run(["wsl", "-u", "postgres", "-d", "Debian", "psql", "-d", "healcancer_test", "-t", "-A", "-c", "SELECT count(*) FROM \"Patient\" WHERE id LIKE 'pat_b3_%';"], capture_output=True, text=True)
        count = int(res.stdout.strip())
        if count == 0:
            print("\n[DB Hygiene] Verified: Zero test-created patient/doctor records remain in healcancer_test.")
        else:
            print(f"\n[DB Hygiene] Notice: {count} test-created synthetic records present in healcancer_test.")
    except Exception as e:
        print(f"\n[DB Hygiene] Warning: Could not verify DB hygiene: {e}")

if __name__ == "__main__":
    fixtures = seed_synthetic_doctor_data()
    try:
        test_api_endpoints(fixtures)
        test_browser_pages(fixtures)
    finally:
        cleanup_synthetic_doctor_data(fixtures)

    check_test_hygiene()

    passed = sum(1 for r in results if r["status"] == "PASS")
    total = len(results)
    print(f"\n==========================================")
    print(f"Batch 3 Doctor Portal Verification: {passed}/{total} PASSED")
    print(f"==========================================")
    if passed < total:
        sys.exit(1)
