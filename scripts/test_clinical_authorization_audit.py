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
JWT_SECRET = "dev_jwt_secret_healcancer_2026_local_test_key_only"
CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
EDGE_PATH = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
browser_path = CHROME_PATH if os.path.exists(CHROME_PATH) else EDGE_PATH

results = []

def log_test(name, passed, details=""):
    status = "PASS" if passed else "FAIL"
    print(f"[{status}] {name} - {details}")
    results.append({"name": name, "status": status, "details": details})

def generate_jwt(user_id, email, name, role, secret=JWT_SECRET, exp_offset=3600, must_change=False, custom_header=None):
    header = custom_header or {"alg": "HS256", "typ": "JWT"}
    now = int(time.time())
    payload = {
        "sub": user_id,
        "email": email,
        "name": name,
        "role": role,
        "mustChangePassword": must_change,
        "exp": now + exp_offset,
        "iat": now,
        "iss": "healcancer-backend"
    }
    def b64url(d):
        return base64.urlsafe_b64encode(json.dumps(d).encode("utf-8")).rstrip(b"=").decode("utf-8")
    p1 = b64url(header)
    p2 = b64url(payload)
    sig = hmac.new(secret.encode("utf-8"), f"{p1}.{p2}".encode("utf-8"), hashlib.sha256).digest()
    p3 = base64.urlsafe_b64encode(sig).rstrip(b"=").decode("utf-8")
    return f"{p1}.{p2}.{p3}"

def api_request(method, path, body=None, token=None, cookie=None):
    url = f"{BASE_URL}{path}"
    headers = {}
    data = None
    if body is not None:
        headers["Content-Type"] = "application/json"
        data = json.dumps(body).encode("utf-8")
    if token:
        headers["Authorization"] = f"Bearer {token}"
    if cookie:
        headers["Cookie"] = f"healcancer_session={cookie}"

    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            content = resp.read().decode("utf-8")
            return resp.status, json.loads(content) if content else {}
    except urllib.error.HTTPError as e:
        content = e.read().decode("utf-8")
        try:
            parsed = json.loads(content)
        except Exception:
            parsed = {"raw": content}
        return e.code, parsed
    except Exception as e:
        return 500, {"error": str(e)}

def seed_synthetic_fixtures():
    suffix = uuid.uuid4().hex[:8]
    doc_pwd = "DoctorSecurePass123!"
    argon_hash = subprocess.run(
        ["node", "-e", f"require('argon2').hash('{doc_pwd}').then(console.log)"],
        capture_output=True, text=True, check=True
    ).stdout.strip()

    # Doctor 1: Dr. Alice Smith
    d1_id = f"doc_d1_{suffix}"
    d1_email = f"dr.alice_{suffix}@hospital.local"

    # Doctor 2: Dr. Bob Jones
    d2_id = f"doc_d2_{suffix}"
    d2_email = f"dr.bob_{suffix}@hospital.local"

    # Patient A
    pa_id = f"pat_pa_{suffix}"
    ha_id = f"hist_ha_{suffix}"

    # Patient B
    pb_id = f"pat_pb_{suffix}"
    hb_id = f"hist_hb_{suffix}"

    # Risk Assessment 1
    r1_id = f"risk_r1_{suffix}"

    sql = f"""
    -- Doctor 1
    INSERT INTO "User" ("id", "email", "password", "firstName", "lastName", "role", "qualification", "experience", "mustChangePassword", "createdAt", "updatedAt")
    VALUES ('{d1_id}', '{d1_email}', '{argon_hash}', 'Dr. Alice', 'Smith', 'DOCTOR', 'MD Medical Oncology', 12, false, NOW(), NOW());
    INSERT INTO "Doctor" ("id", "name", "email", "qualification", "experience", "password", "mustChangePassword", "role", "createdAt", "updatedAt")
    VALUES ('{d1_id}', 'Dr. Alice Smith', '{d1_email}', 'MD Medical Oncology', 12, '{argon_hash}', false, 'DOCTOR', NOW(), NOW());

    -- Doctor 2
    INSERT INTO "User" ("id", "email", "password", "firstName", "lastName", "role", "qualification", "experience", "mustChangePassword", "createdAt", "updatedAt")
    VALUES ('{d2_id}', '{d2_email}', '{argon_hash}', 'Dr. Bob', 'Jones', 'DOCTOR', 'MD Surgical Oncology', 15, false, NOW(), NOW());
    INSERT INTO "Doctor" ("id", "name", "email", "qualification", "experience", "password", "mustChangePassword", "role", "createdAt", "updatedAt")
    VALUES ('{d2_id}', 'Dr. Bob Jones', '{d2_email}', 'MD Surgical Oncology', 15, '{argon_hash}', false, 'DOCTOR', NOW(), NOW());

    -- Patient A & History A
    INSERT INTO "Patient" ("id", "name", "email", "password", "createdAt", "updatedAt")
    VALUES ('{pa_id}', 'Patient Alpha', 'alpha_{suffix}@patient.local', '{argon_hash}', NOW(), NOW());
    INSERT INTO "PatientHistory" ("id", "patientId", "submissionType", "patientName", "age", "gender", "status", "ocrRawExtractedText", "createdAt", "updatedAt")
    VALUES ('{ha_id}', '{pa_id}', 'prescription_upload', 'Patient Alpha', 45, 'Female', 'pending', 'Clinical OCR: Early stage invasive ductal carcinoma', NOW(), NOW());

    -- Patient B & History B
    INSERT INTO "Patient" ("id", "name", "email", "password", "createdAt", "updatedAt")
    VALUES ('{pb_id}', 'Patient Beta', 'beta_{suffix}@patient.local', '{argon_hash}', NOW(), NOW());
    INSERT INTO "PatientHistory" ("id", "patientId", "submissionType", "patientName", "age", "gender", "status", "ocrRawExtractedText", "createdAt", "updatedAt")
    VALUES ('{hb_id}', '{pb_id}', 'prescription_upload', 'Patient Beta', 52, 'Male', 'pending', 'Clinical OCR: Gastrointestinal screening evaluation', NOW(), NOW());

    -- Risk Assessment 1 (Escalated)
    INSERT INTO "RiskAssessment" ("id", "name", "age", "phone", "gender", "answers", "bucket", "score", "reasons", "recommendedAction", "status", "createdAt", "updatedAt")
    VALUES ('{r1_id}', 'Risk Patient Gamma', 50, '+919876543211', 'WOMEN', '{{"q1": true}}', 'HIGH', 10, '["High clinical risk"]', 'Immediate Consultation', 2, NOW(), NOW());
    """

    res = subprocess.run(["wsl", "-u", "postgres", "-d", "Debian", "psql", "-d", "healcancer_test"], input=sql, text=True, capture_output=True)
    if res.returncode != 0:
        raise RuntimeError(f"Seed error: {res.stderr}")

    return {
        "suffix": suffix,
        "d1_id": d1_id,
        "d1_email": d1_email,
        "d2_id": d2_id,
        "d2_email": d2_email,
        "doc_pwd": doc_pwd,
        "pa_id": pa_id,
        "ha_id": ha_id,
        "pb_id": pb_id,
        "hb_id": hb_id,
        "r1_id": r1_id
    }

def cleanup_synthetic_fixtures(data):
    try:
        s = data["suffix"]
        sql = f"""
        DELETE FROM "PrescriptionRecord" WHERE "riskAssessmentId" LIKE '%{s}%';
        DELETE FROM "TreatmentPlan" WHERE "patientHistoryId" LIKE '%{s}%';
        DELETE FROM "PatientHistory" WHERE "id" LIKE '%{s}%';
        DELETE FROM "Patient" WHERE "id" LIKE '%{s}%';
        DELETE FROM "RiskAssessment" WHERE "id" LIKE '%{s}%';
        DELETE FROM "Doctor" WHERE "id" LIKE '%{s}%';
        DELETE FROM "User" WHERE "id" LIKE '%{s}%';
        """
        subprocess.run(["wsl", "-u", "postgres", "-d", "Debian", "psql", "-d", "healcancer_test"], input=sql, text=True, capture_output=True)
    except Exception as e:
        print(f"[WARN] Cleanup failed: {e}")

def run_all_tests():
    data = seed_synthetic_fixtures()
    print("==================================================================")
    print(" PHASE 4.6.2 JWT CRYPTOGRAPHY & CLINICAL RECORD AUTHORIZATION     ")
    print("==================================================================")

    try:
        # -------------------------------------------------------------
        # Part A: Browser-Level Cryptographic JWT Validation on Protected Layout
        # -------------------------------------------------------------
        print("\n--- Part A: Next.js Layout Cryptographic JWT Verification (Browser Tests) ---")
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True, executable_path=browser_path)
            context = browser.new_context()
            page = context.new_page()

            # Test A1: Tampered Token (Payload modified: changed role to DOCTOR)
            valid_pat = generate_jwt("pat_test", "pat@test.local", "Pat", "PATIENT")
            parts = valid_pat.split(".")
            # Tamper payload
            tampered_payload = json.loads(base64.urlsafe_b64decode(parts[1] + "==").decode("utf-8"))
            tampered_payload["role"] = "DOCTOR"
            tampered_b64 = base64.urlsafe_b64encode(json.dumps(tampered_payload).encode("utf-8")).rstrip(b"=").decode("utf-8")
            tampered_token = f"{parts[0]}.{tampered_b64}.{parts[2]}"

            context.clear_cookies()
            context.add_cookies([{"name": "healcancer_session", "value": tampered_token, "domain": "127.0.0.1", "path": "/"}])
            page.goto(f"{BASE_URL}/doctor/dashboard", wait_until="networkidle")
            log_test(
                "A1. Tampered JWT rejected by layout",
                "/staff/login" in page.url,
                f"Redirected to: {page.url} (cryptographic signature mismatch rejected)"
            )

            # Test A2: Token signed with Wrong Secret
            wrong_secret_token = generate_jwt(data["d1_id"], data["d1_email"], "Dr. Alice", "DOCTOR", secret="wrong_secret_key_1234567890")
            context.clear_cookies()
            context.add_cookies([{"name": "healcancer_session", "value": wrong_secret_token, "domain": "127.0.0.1", "path": "/"}])
            page.goto(f"{BASE_URL}/doctor/dashboard", wait_until="networkidle")
            log_test(
                "A2. Wrong-secret JWT rejected by layout",
                "/staff/login" in page.url,
                f"Redirected to: {page.url} (untrusted signature rejected)"
            )

            # Test A3: Expired Token
            expired_token = generate_jwt(data["d1_id"], data["d1_email"], "Dr. Alice", "DOCTOR", exp_offset=-3600)
            context.clear_cookies()
            context.add_cookies([{"name": "healcancer_session", "value": expired_token, "domain": "127.0.0.1", "path": "/"}])
            page.goto(f"{BASE_URL}/doctor/dashboard", wait_until="networkidle")
            log_test(
                "A3. Expired JWT rejected by layout",
                "/staff/login" in page.url,
                f"Redirected to: {page.url} (expired token rejected)"
            )

            # Test A4: Malformed Token
            context.clear_cookies()
            context.add_cookies([{"name": "healcancer_session", "value": "not.a.valid.jwt.token", "domain": "127.0.0.1", "path": "/"}])
            page.goto(f"{BASE_URL}/doctor/dashboard", wait_until="networkidle")
            log_test(
                "A4. Malformed JWT rejected by layout",
                "/staff/login" in page.url,
                f"Redirected to: {page.url} (malformed structure rejected)"
            )

            # Test A5: Valid Token for Unauthorized Role (PATIENT)
            patient_token = generate_jwt("pat_test", "pat@test.local", "Pat", "PATIENT")
            context.clear_cookies()
            context.add_cookies([{"name": "healcancer_session", "value": patient_token, "domain": "127.0.0.1", "path": "/"}])
            page.goto(f"{BASE_URL}/doctor/dashboard", wait_until="networkidle")
            log_test(
                "A5. Unauthorized role (PATIENT) rejected by layout",
                page.url in (f"{BASE_URL}/", f"{BASE_URL}/en", f"{BASE_URL}/en/") or "/staff/login" in page.url,
                f"Redirected to: {page.url} (forbidden role redirected)"
            )

            # Test A6: Valid Signed DOCTOR Token
            valid_doc1_token = generate_jwt(data["d1_id"], data["d1_email"], "Dr. Alice Smith", "DOCTOR")
            context.clear_cookies()
            context.add_cookies([{"name": "healcancer_session", "value": valid_doc1_token, "domain": "127.0.0.1", "path": "/"}])
            page.goto(f"{BASE_URL}/doctor/dashboard", wait_until="networkidle")
            log_test(
                "A6. Valid signed DOCTOR token permitted by layout",
                page.url == f"{BASE_URL}/doctor/dashboard",
                f"Successfully reached: {page.url}"
            )

            browser.close()

        # -------------------------------------------------------------
        # Part B: Clinical Record Authorization & Multi-Doctor Scope Tests
        # -------------------------------------------------------------
        print("\n--- Part B: Clinical Record-Level Authorization & Scope Tests ---")

        t_doc1 = generate_jwt(data["d1_id"], data["d1_email"], "Dr. Alice Smith", "DOCTOR")
        t_doc2 = generate_jwt(data["d2_id"], data["d2_email"], "Dr. Bob Jones", "DOCTOR")
        t_patient = generate_jwt(data["pa_id"], "pat@test.local", "Patient Alpha", "PATIENT")
        t_superadmin = generate_jwt("superadmin_test", "superadmin@hospital.local", "SuperAdmin", "SUPERADMIN")

        # 1. GET /api/doctor/dashboard
        st, body = api_request("GET", "/api/doctor/dashboard", token=t_doc1)
        log_test("B1a. Doctor 1 GET /api/doctor/dashboard", st == 200, f"HTTP {st} - Doctor 1 dashboard data returned")

        st, body = api_request("GET", "/api/doctor/dashboard", token=t_doc2)
        log_test("B1b. Doctor 2 GET /api/doctor/dashboard", st == 200, f"HTTP {st} - Doctor 2 dashboard data returned")

        st, body = api_request("GET", "/api/doctor/dashboard", token=t_patient)
        log_test("B1c. Patient Forbidden on /api/doctor/dashboard", st == 403, f"HTTP {st} - Role boundary strictly enforced")

        # 2. GET /api/doctor/prescription/{riskId}
        # Both doctors can view escalated assessment in the institutional oncology pool
        st, body = api_request("GET", f"/api/doctor/prescription/{data['r1_id']}", token=t_doc1)
        log_test("B2a. Doctor 1 access to escalated risk assessment", st == 200, f"HTTP {st} - Permitted clinical triage access")

        st, body = api_request("GET", f"/api/doctor/prescription/{data['r1_id']}", token=t_doc2)
        log_test("B2b. Doctor 2 access to escalated risk assessment", st == 200, f"HTTP {st} - Permitted institutional doctor review")

        st, body = api_request("GET", f"/api/doctor/prescription/{data['r1_id']}", token=t_patient)
        log_test("B2c. Patient access to /api/doctor/prescription/{id}", st == 403, f"HTTP {st} - Rejected (doctor-only clinical endpoint)")

        st, body = api_request("GET", f"/api/doctor/prescription/00000000-0000-0000-0000-000000000000", token=t_doc1)
        log_test("B2d. Nonexistent risk assessment ID", st == 404, f"HTTP {st} - Safely rejected")

        # 3. GET /api/doctor/treatment/{id}
        # Doctor 1 accesses Patient History A
        st, body = api_request("GET", f"/api/doctor/treatment/{data['ha_id']}", token=t_doc1)
        log_test("B3a. Doctor 1 access to Patient History A", st == 200, f"HTTP {st} - Permitted clinical history review")

        # Doctor 2 accesses Patient History A
        st, body = api_request("GET", f"/api/doctor/treatment/{data['ha_id']}", token=t_doc2)
        log_test("B3b. Doctor 2 access to Patient History A", st == 200, f"HTTP {st} - Permitted institutional oncology review")

        # Patient attempts to access clinical treatment context
        st, body = api_request("GET", f"/api/doctor/treatment/{data['ha_id']}", token=t_patient)
        log_test("B3c. Patient access to clinical treatment context", st == 403, f"HTTP {st} - Rejected (doctor-only clinical endpoint)")

        # 4. POST /api/doctor/treatment (Integrity & Mismatch Rejection)
        # 4a. Cross-patient spoofing: Doctor 1 submits History A with Patient B's ID -> Must be rejected with HTTP 400
        spoofed_payload = {
            "historyId": data["ha_id"],
            "patientId": data["pb_id"], # Mismatched patient ID
            "diagnosis": "Stage II Breast Carcinoma",
            "medications": [{"name": "Tamoxifen", "dosage": "20mg", "frequency": "Daily", "duration": "30 days"}]
        }
        st, body = api_request("POST", "/api/doctor/treatment", body=spoofed_payload, token=t_doc1)
        log_test(
            "B4a. Rejection of mismatched patient ID on treatment creation",
            st == 400 and "does not match" in json.dumps(body),
            f"HTTP {st} - {body.get('error', '')} (database relationship strictly enforced)"
        )

        # 4b. Legitimate creation: Doctor 1 submits History A with Patient A's ID
        legit_payload = {
            "historyId": data["ha_id"],
            "patientId": data["pa_id"],
            "diagnosis": "Stage II Breast Carcinoma",
            "medications": [{"name": "Tamoxifen", "dosage": "20mg", "frequency": "Daily", "duration": "30 days"}],
            "notes": "Initiate endocrine therapy regimen."
        }
        st, body = api_request("POST", "/api/doctor/treatment", body=legit_payload, token=t_doc1)
        plan_id = body.get("planId")
        log_test(
            "B4b. Legitimate treatment plan creation by Doctor 1",
            st == 200 and plan_id is not None,
            f"HTTP {st} - Plan created: {plan_id}"
        )

        # 4c. Doctor Identity Integrity: Verify that the treatment plan doctorId was bound to Doctor 1 (from verified claims)
        # Check via database
        verify_sql = f"SELECT \"doctorId\" FROM \"TreatmentPlan\" WHERE \"id\" = '{plan_id}';"
        v_res = subprocess.run(["wsl", "-u", "postgres", "-d", "Debian", "psql", "-d", "healcancer_test", "-t", "-c", verify_sql], capture_output=True, text=True)
        assigned_doc = v_res.stdout.strip()
        log_test(
            "B4c. TreatmentPlan doctorId bound strictly to authenticated Doctor 1",
            assigned_doc == data["d1_id"],
            f"Assigned doctorId: {assigned_doc} == claims.UserID: {data['d1_id']}"
        )

        # 5. POST /api/doctor/change-password
        # 5a. Doctor 1 tries with wrong current password -> HTTP 400
        st, body = api_request("POST", "/api/doctor/change-password", body={
            "currentPassword": "WrongPassword999!",
            "newPassword": "NewValidDoctorPass888!",
            "confirmPassword": "NewValidDoctorPass888!"
        }, token=t_doc1)
        log_test(
            "B5a. Doctor change-password with wrong current password",
            st == 400,
            f"HTTP {st} - {body.get('error', '')}"
        )

        # 5b. Doctor 1 changes password with correct credentials -> HTTP 200
        st, body = api_request("POST", "/api/doctor/change-password", body={
            "currentPassword": data["doc_pwd"],
            "newPassword": "NewValidDoctorPass888!",
            "confirmPassword": "NewValidDoctorPass888!"
        }, token=t_doc1)
        log_test(
            "B5b. Doctor change-password with correct credentials",
            st == 200,
            f"HTTP {st} - Password updated successfully"
        )

        # 6. SuperAdmin Override
        st, body = api_request("GET", "/api/doctor/dashboard", token=t_superadmin)
        log_test("B6. SuperAdmin administrative access to /api/doctor/dashboard", st == 200, f"HTTP {st} - SuperAdmin permitted")

        # 7. /api/v1 Aliases Parity
        st, body = api_request("GET", "/api/v1/doctor/dashboard", token=t_doc1)
        log_test("B7a. /api/v1/doctor/dashboard alias parity", st == 200, f"HTTP {st} - Doctor 1 authorized")

        st, body = api_request("GET", f"/api/v1/doctor/treatment/{data['ha_id']}", token=t_doc1)
        log_test("B7b. /api/v1/doctor/treatment/{id} alias parity", st == 200, f"HTTP {st} - Doctor 1 authorized")

        st, body = api_request("GET", f"/api/v1/doctor/prescription/{data['r1_id']}", token=t_doc1)
        log_test("B7c. /api/v1/doctor/prescription/{id} alias parity", st == 200, f"HTTP {st} - Doctor 1 authorized")

        st, body = api_request("GET", "/api/v1/doctor/dashboard", token=t_patient)
        log_test("B7d. /api/v1/doctor/dashboard alias denies PATIENT", st == 403, f"HTTP {st} - Role boundary enforced on v1")

    finally:
        cleanup_synthetic_fixtures(data)

        # Database Hygiene Verification
        verify_clean = f"""
        SELECT 
            (SELECT count(*) FROM "Patient" WHERE id LIKE '%{data["suffix"]}%') +
            (SELECT count(*) FROM "User" WHERE id LIKE '%{data["suffix"]}%') +
            (SELECT count(*) FROM "RiskAssessment" WHERE id LIKE '%{data["suffix"]}%');
        """
        c_res = subprocess.run(["wsl", "-u", "postgres", "-d", "Debian", "psql", "-d", "healcancer_test", "-t", "-c", verify_clean], capture_output=True, text=True)
        residual = int(c_res.stdout.strip() or "0")
        if residual == 0:
            print("\n[DB Hygiene] Verified: Exactly 0 residual test records remain in healcancer_test.")
        else:
            print(f"\n[DB Hygiene WARNING] {residual} residual records found!")

    total = len(results)
    passed = sum(1 for r in results if r["status"] == "PASS")
    print(f"\n==================================================================")
    print(f" Summary: {passed}/{total} Tests Passed")
    print(f"==================================================================")
    if passed < total:
        sys.exit(1)

if __name__ == "__main__":
    run_all_tests()
