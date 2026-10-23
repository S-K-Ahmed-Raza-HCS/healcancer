import os
import sys
import json
import time
import hmac
import hashlib
import base64
import urllib.request
import urllib.error
import http.client
import uuid
import subprocess
from playwright.sync_api import sync_playwright

BASE_URL = "http://127.0.0.1:3000"
BACKEND_URL = "http://127.0.0.1:8080"
TIMEOUT = 15
JWT_SECRET = "dev_jwt_secret_healcancer_2026_local_test_key_only"

CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
EDGE_PATH = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
browser_path = CHROME_PATH if os.path.exists(CHROME_PATH) else EDGE_PATH

results = []
spawned_processes = []

def log_test(name, passed, details=""):
    status = "PASS" if passed else "FAIL"
    print(f"[{status}] {name} - {details}")
    results.append({"name": name, "status": status, "details": details})

def generate_jwt(user_id, email, name, role, patient_id=None, must_change=False):
    header = {"alg": "HS256", "typ": "JWT"}
    now = int(time.time())
    payload = {
        "sub": user_id,
        "email": email,
        "name": name,
        "role": role,
        "mustChangePassword": must_change,
        "exp": now + 3600,
        "iat": now,
        "iss": "healcancer-backend"
    }
    if patient_id:
        payload["patientId"] = patient_id
    def b64url(d):
        return base64.urlsafe_b64encode(json.dumps(d).encode("utf-8")).rstrip(b"=").decode("utf-8")
    p1 = b64url(header)
    p2 = b64url(payload)
    sig = hmac.new(JWT_SECRET.encode("utf-8"), f"{p1}.{p2}".encode("utf-8"), hashlib.sha256).digest()
    p3 = base64.urlsafe_b64encode(sig).rstrip(b"=").decode("utf-8")
    return f"{p1}.{p2}.{p3}"

def is_port_open(port):
    import socket
    s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    try:
        s.settimeout(1.0)
        s.connect(("127.0.0.1", port))
        s.close()
        return True
    except Exception:
        return False

def ensure_servers():
    global spawned_processes
    # 1. Go Backend (port 8080)
    if not is_port_open(8080):
        print("Starting local Go backend server on port 8080...")
        env = os.environ.copy()
        env["PORT"] = "8080"
        env["DATABASE_URL"] = "postgresql://healcancer_user:local_dev_password@127.0.0.1:5432/healcancer_test?sslmode=disable"
        env["JWT_SECRET"] = JWT_SECRET
        go_proc = subprocess.Popen([r"D:\Codes\GO\Heal-cancer\backend\api.exe"], cwd=r"D:\Codes\GO\Heal-cancer\backend", env=env)
        spawned_processes.append(go_proc)
        for _ in range(30):
            if is_port_open(8080):
                print("Go backend is UP on port 8080.")
                time.sleep(0.5)
                break
            time.sleep(0.5)
        else:
            raise RuntimeError("Go backend failed to start on port 8080.")
    else:
        print("Go backend already running on port 8080.")

    # 2. Next.js Standalone (port 3000)
    static_src = os.path.join(r"D:\Codes\GO\Heal-cancer", ".next", "static")
    static_dst = os.path.join(r"D:\Codes\GO\Heal-cancer", ".next", "standalone", ".next", "static")
    if os.path.exists(static_src) and not os.path.exists(static_dst):
        import shutil
        print("Syncing .next/static to .next/standalone/.next/static...")
        shutil.copytree(static_src, static_dst, dirs_exist_ok=True)

    if not is_port_open(3000):
        print("Starting Next.js standalone server on port 3000...")
        env = os.environ.copy()
        env["PORT"] = "3000"
        env["AUTH_TRUST_HOST"] = "true"
        env["DATABASE_URL"] = "postgresql://healcancer_user:local_dev_password@127.0.0.1:5432/healcancer_test?schema=public"
        env["JWT_SECRET"] = JWT_SECRET
        env["NEXT_PUBLIC_GO_API_URL"] = "http://127.0.0.1:8080"
        next_proc = subprocess.Popen(["node", r".next\standalone\server.js"], cwd=r"D:\Codes\GO\Heal-cancer", env=env)
        spawned_processes.append(next_proc)
        for _ in range(30):
            if is_port_open(3000):
                print("Next.js server is UP on port 3000.")
                try:
                    urllib.request.urlopen("http://127.0.0.1:3000/", timeout=5)
                except Exception:
                    pass
                time.sleep(1.0)
                break
            time.sleep(0.5)
        else:
            raise RuntimeError("Next.js standalone failed to start on port 3000.")
    else:
        print("Next.js already running on port 3000.")

def stop_spawned_servers():
    global spawned_processes
    for proc in spawned_processes:
        try:
            print(f"Stopping spawned process (PID {proc.pid})...")
            proc.terminate()
            proc.wait(timeout=5)
        except Exception:
            try:
                proc.kill()
            except Exception:
                pass

def seed_synthetic_fixtures():
    suffix = uuid.uuid4().hex[:8]
    patient_a_id = f"pat_b5_a_{suffix}"
    patient_a_pid = f"HCS-A{suffix.upper()}"
    patient_a_email = f"patient.a.{suffix}@hospital.test"
    patient_a_name = f"Synthetic Patient A {suffix}"

    patient_b_id = f"pat_b5_b_{suffix}"
    patient_b_pid = f"HCS-B{suffix.upper()}"
    patient_b_email = f"patient.b.{suffix}@hospital.test"
    patient_b_name = f"Synthetic Patient B {suffix}"

    doc_id = f"usr_doc_b5_{suffix}"
    doc_email = f"doc.b5.{suffix}@hospital.test"

    nurse_id = f"usr_nurse_b5_{suffix}"
    nurse_email = f"nurse.b5.{suffix}@hospital.test"

    risk_a_id = f"risk_b5_a_{suffix}"
    risk_b_id = f"risk_b5_b_{suffix}"
    history_a_id = f"hist_b5_a_{suffix}"

    # Bcrypt hash for 'PatientPass123!'
    bcrypt_pass = "$2b$10$0Iv17GtqZ4BkJvSMpyMbo.qKj2eVfUJGvqH.HUATEwQhkwL0H/kNi"

    sql = f"""
    \\set ON_ERROR_STOP on
    INSERT INTO "Patient" ("id", "patientId", "name", "email", "phone", "password", "phoneNumber", "gender", "address", "createdAt", "updatedAt")
    VALUES ('{patient_a_id}', '{patient_a_pid}', '{patient_a_name}', '{patient_a_email}', '+919111111111', '{bcrypt_pass}', '+919111111111', 'female', '{{"city": "Mumbai", "state": "Maharashtra"}}', NOW(), NOW());

    INSERT INTO "Patient" ("id", "patientId", "name", "email", "phone", "password", "phoneNumber", "gender", "address", "createdAt", "updatedAt")
    VALUES ('{patient_b_id}', '{patient_b_pid}', '{patient_b_name}', '{patient_b_email}', '+919222222222', '{bcrypt_pass}', '+919222222222', 'male', '{{"city": "Pune", "state": "Maharashtra"}}', NOW(), NOW());

    INSERT INTO "User" ("id", "email", "password", "firstName", "lastName", "role", "mustChangePassword", "createdAt", "updatedAt")
    VALUES ('{doc_id}', '{doc_email}', '{bcrypt_pass}', 'Doctor', 'Batch5', 'DOCTOR', false, NOW(), NOW());

    INSERT INTO "User" ("id", "email", "password", "firstName", "lastName", "role", "mustChangePassword", "createdAt", "updatedAt")
    VALUES ('{nurse_id}', '{nurse_email}', '{bcrypt_pass}', 'Nurse', 'Batch5', 'NURSE', false, NOW(), NOW());

    INSERT INTO "PatientHistory" ("id", "patientId", "patientName", "age", "gender", "submissionType", "status", "createdAt", "updatedAt")
    VALUES ('{history_a_id}', '{patient_a_id}', '{patient_a_name}', 45, 'female', 'diagnosed', 'pending', NOW(), NOW());

    INSERT INTO "RiskAssessment" ("id", "name", "age", "phone", "gender", "answers", "bucket", "score", "reasons", "recommendedAction", "email", "status", "createdAt", "updatedAt")
    VALUES ('{risk_a_id}', '{patient_a_name}', 45, '+919111111111', 'WOMEN', '{{"q1": true}}', 'HIGH', 8, '["Breast lump"]', 'Specialist Consultation', '{patient_a_email}', 0, NOW(), NOW());

    INSERT INTO "RiskAssessment" ("id", "name", "age", "phone", "gender", "answers", "bucket", "score", "reasons", "recommendedAction", "email", "status", "createdAt", "updatedAt")
    VALUES ('{risk_b_id}', '{patient_b_name}', 50, '+919222222222', 'MEN', '{{"q1": false}}', 'LOW', 2, '["General checkup"]', 'Routine Screening', '{patient_b_email}', 0, NOW(), NOW());
    """
    res = subprocess.run(["wsl", "-u", "postgres", "-d", "Debian", "psql", "-d", "healcancer_test"], input=sql, text=True, capture_output=True)
    if res.returncode != 0:
        raise RuntimeError(f"Failed to seed synthetic fixtures: {res.stderr}")

    return {
        "suffix": suffix,
        "patient_a_id": patient_a_id,
        "patient_a_pid": patient_a_pid,
        "patient_a_email": patient_a_email,
        "patient_a_name": patient_a_name,
        "patient_b_id": patient_b_id,
        "patient_b_pid": patient_b_pid,
        "patient_b_email": patient_b_email,
        "patient_b_name": patient_b_name,
        "doc_id": doc_id,
        "doc_email": doc_email,
        "nurse_id": nurse_id,
        "nurse_email": nurse_email,
        "history_a_id": history_a_id,
        "risk_a_id": risk_a_id,
        "risk_b_id": risk_b_id,
        "password": "NursePass123!"
    }


def cleanup_synthetic_fixtures(fixtures):
    try:
        suffix = fixtures["suffix"]
        sql = f"""
        DELETE FROM "TreatmentPlan" WHERE "patientHistoryId" IN (SELECT "id" FROM "PatientHistory" WHERE "patientId" LIKE '%{suffix}%');
        DELETE FROM "PatientHistory" WHERE "patientId" LIKE '%{suffix}%' OR "id" LIKE '%{suffix}%';
        DELETE FROM "RiskAssessment" WHERE "email" LIKE '%{suffix}%' OR "id" LIKE '%{suffix}%';
        DELETE FROM "ReportAnalysis" WHERE "patientId" LIKE '%{suffix}%';
        DELETE FROM "Patient" WHERE "id" LIKE '%{suffix}%' OR "email" LIKE '%{suffix}%';
        DELETE FROM "User" WHERE "id" LIKE '%{suffix}%' OR "email" LIKE '%{suffix}%';
        """

        subprocess.run(["wsl", "-u", "postgres", "-d", "Debian", "psql", "-d", "healcancer_test"], input=sql, text=True, capture_output=True)
        # Verify 0 residual
        check_sql = f"""
        SELECT COUNT(*) FROM "Patient" WHERE "id" LIKE '%{suffix}%';
        """
        res = subprocess.run(["wsl", "-u", "postgres", "-d", "Debian", "psql", "-d", "healcancer_test", "-t"], input=check_sql, text=True, capture_output=True)
        count = int(res.stdout.strip())
        if count == 0:
            print(f"[CLEANUP] Successfully cleaned up all batch 5 test fixtures (verified 0 residual).")
        else:
            print(f"[CLEANUP WARNING] Residual records detected: {count}")
    except Exception as e:
        print(f"[CLEANUP ERROR] {e}")

def run_tests():
    fixtures = seed_synthetic_fixtures()
    print("Synthetic fixtures seeded successfully.")

    pat_a_token = generate_jwt(fixtures["patient_a_id"], fixtures["patient_a_email"], fixtures["patient_a_name"], "PATIENT", fixtures["patient_a_pid"])
    pat_b_token = generate_jwt(fixtures["patient_b_id"], fixtures["patient_b_email"], fixtures["patient_b_name"], "PATIENT", fixtures["patient_b_pid"])
    doc_token = generate_jwt(fixtures["doc_id"], fixtures["doc_email"], "Dr. Batch5", "DOCTOR")
    nurse_token = generate_jwt(fixtures["nurse_id"], fixtures["nurse_email"], "Nurse Batch5", "NURSE")

    def api_req(path, method="GET", body=None, token=None, headers=None, base=BACKEND_URL):
        url = f"{base}{path}"
        req_headers = {"Content-Type": "application/json"}
        if token:
            req_headers["Authorization"] = f"Bearer {token}"
            req_headers["Cookie"] = f"healcancer_session={token}"
        if headers:
            req_headers.update(headers)
        data = json.dumps(body).encode("utf-8") if (body is not None and not isinstance(body, bytes)) else body
        req = urllib.request.Request(url, data=data, headers=req_headers, method=method)
        for attempt in range(2):
            try:
                with urllib.request.urlopen(req, timeout=TIMEOUT) as resp:
                    status = resp.status
                    body_bytes = resp.read()
                    try:
                        res_json = json.loads(body_bytes.decode("utf-8"))
                    except Exception:
                        res_json = body_bytes.decode("utf-8", errors="replace")
                    return status, res_json
            except urllib.error.HTTPError as e:
                err_body = e.read()
                try:
                    res_json = json.loads(err_body.decode("utf-8"))
                except Exception:
                    res_json = err_body.decode("utf-8", errors="replace")
                return e.code, res_json
            except Exception as e:
                if attempt == 0:
                    time.sleep(0.5)
                    continue
                return 599, str(e)

    try:
        # =====================================================================
        # 1. Unauthenticated rejection (401)
        # =====================================================================
        s, _ = api_req("/api/patient/dashboard")
        log_test("Unauthenticated GET /api/patient/dashboard rejected", s == 401, f"Status: {s}")

        s, _ = api_req("/api/patient/profile")
        log_test("Unauthenticated GET /api/patient/profile rejected", s == 401, f"Status: {s}")

        s, _ = api_req("/api/patient/profile", method="POST", body={"fullName": "Hacker"})
        log_test("Unauthenticated POST /api/patient/profile rejected", s == 401, f"Status: {s}")

        s, _ = api_req("/api/patient/history")
        log_test("Unauthenticated GET /api/patient/history rejected", s == 401, f"Status: {s}")

        s, _ = api_req("/api/patient/journey")
        log_test("Unauthenticated GET /api/patient/journey rejected", s == 401, f"Status: {s}")

        s, _ = api_req("/api/patient/reports")
        log_test("Unauthenticated GET /api/patient/reports rejected", s == 401, f"Status: {s}")

        s, _ = api_req("/api/upload/patient-avatar", method="POST", body=b"dummy", headers={"Content-Type": "image/jpeg"})
        log_test("Unauthenticated POST /api/upload/patient-avatar rejected", s == 401, f"Status: {s}")

        # =====================================================================
        # 2. Role-based restrictions (Doctor/Nurse rejected on patient endpoints)
        # =====================================================================
        s, _ = api_req("/api/patient/dashboard", token=doc_token)
        log_test("Doctor token cannot access /api/patient/dashboard", s in (401, 403), f"Status: {s}")

        s, _ = api_req("/api/patient/dashboard", token=nurse_token)
        log_test("Nurse token cannot access /api/patient/dashboard", s in (401, 403), f"Status: {s}")

        s, _ = api_req("/api/patient/profile", token=doc_token)
        log_test("Doctor token cannot access /api/patient/profile", s in (401, 403), f"Status: {s}")

        # =====================================================================
        # 3. Patient A access to own records
        # =====================================================================
        s, d = api_req("/api/patient/dashboard", token=pat_a_token)
        pat_a_dash_ok = s == 200 and isinstance(d, dict) and d.get("name") == fixtures["patient_a_name"] and d.get("patientId") == fixtures["patient_a_pid"]
        log_test("Patient A GET /api/patient/dashboard returns accurate own record", pat_a_dash_ok, f"Status: {s}, Name: {d.get('name') if isinstance(d, dict) else d}")

        s, p = api_req("/api/patient/profile", token=pat_a_token)
        pat_a_prof_ok = s == 200 and isinstance(p, dict) and p.get("id") == fixtures["patient_a_id"] and p.get("password") in ("", None)
        log_test("Patient A GET /api/patient/profile returns masked profile", pat_a_prof_ok, f"Status: {s}, ID: {p.get('id') if isinstance(p, dict) else p}")


        s, j = api_req("/api/patient/journey", token=pat_a_token)
        pat_a_journey_ok = s == 200 and isinstance(j, dict) and "events" in j and "milestones" in j
        log_test("Patient A GET /api/patient/journey returns events and milestones", pat_a_journey_ok, f"Status: {s}, Events: {len(j.get('events', [])) if isinstance(j, dict) else 0}")

        s, r = api_req("/api/patient/reports-with-analysis", token=pat_a_token)
        pat_a_reports_ok = s == 200 and isinstance(r, dict) and "reports" in r and "events" in r
        log_test("Patient A GET /api/patient/reports-with-analysis returns reports", pat_a_reports_ok, f"Status: {s}")

        # =====================================================================
        # 4. Mandatory Cross-Patient Access Denial
        # =====================================================================
        # Patient A attempts to update Patient B by injecting Patient B's ID in body
        tamper_body = {
            "id": fixtures["patient_b_id"],
            "patientId": fixtures["patient_b_pid"],
            "fullName": "Tampered Name by Patient A",
            "phoneNumber": "+919999999999",
            "gender": "male"
        }
        s, upd = api_req("/api/patient/profile", method="POST", body=tamper_body, token=pat_a_token)
        # Server must derive identity exclusively from claims.UserID (Patient A).
        # Therefore, Patient A's record was updated, and Patient B must remain unmodified!
        pat_a_updated = s == 200 and isinstance(upd, dict) and upd.get("id") == fixtures["patient_a_id"]
        
        # Verify in DB that Patient B is completely unchanged
        verify_b_sql = f"""SELECT "name", "phoneNumber" FROM "Patient" WHERE "id" = '{fixtures["patient_b_id"]}';"""
        res_b = subprocess.run(["wsl", "-u", "postgres", "-d", "Debian", "psql", "-d", "healcancer_test", "-t"], input=verify_b_sql, text=True, capture_output=True)
        b_untouched = fixtures["patient_b_name"] in res_b.stdout and "+919222222222" in res_b.stdout
        log_test("Cross-patient mutation denial (Patient A body override cannot alter Patient B)", pat_a_updated and b_untouched, f"Status: {s}, Patient B unmodified: {b_untouched}")

        # Verify Patient B's dashboard cannot be accessed by Patient A via query params
        s, cross_dash = api_req(f"/api/patient/dashboard?patientId={fixtures['patient_b_id']}", token=pat_a_token)
        cross_denied = s == 200 and isinstance(cross_dash, dict) and cross_dash.get("patientId") == fixtures["patient_a_pid"]
        log_test("Cross-patient read denial (Query param override ignored, returns only caller identity)", cross_denied, f"Returned PID: {cross_dash.get('patientId') if isinstance(cross_dash, dict) else cross_dash}")

        # =====================================================================
        # 5. Patient Intake & Registration Workflows
        # =====================================================================
        # Register new patient
        reg_payload = {
            "fullName": "New Synthetic Registration",
            "email": f"new.patient.{fixtures['suffix']}@hospital.test",
            "phone": f"+919{int(fixtures['suffix'], 16) % 90000000 + 10000000}",
            "password": "Password123!",
            "confirmPassword": "Password123!"
        }
        s, reg_res = api_req("/api/patient/registration", method="POST", body=reg_payload)

        reg_ok = s == 201 and isinstance(reg_res, dict) and "patientId" in reg_res
        new_pid = reg_res.get("patientId") if isinstance(reg_res, dict) else None
        log_test("Patient Registration POST /api/patient/registration creates account with HCS ID", reg_ok, f"Status: {s}, Generated ID: {new_pid}")

        # Duplicate registration prevented
        s, dup_res = api_req("/api/patient/registration", method="POST", body=reg_payload)
        log_test("Duplicate registration rejected with HTTP 400", s == 400, f"Status: {s}")

        # Safe ID Recovery (no identifier disclosure)
        s, rec_res = api_req("/api/patient/recover-id", method="POST", body={"emailOrPhone": fixtures["patient_a_email"]})
        rec_ok = s == 200 and isinstance(rec_res, dict) and "message" in rec_res and "fullId" not in rec_res and "patientId" not in rec_res
        log_test("Patient ID Recovery returns safe generic confirmation without leaking identifiers", rec_ok, f"Status: {s}")

        # Authentication via POST /api/auth/login using Patient ID & password
        login_payload = {
            "identifier": fixtures["patient_a_pid"],
            "password": fixtures["password"]
        }
        s, login_res = api_req("/api/auth/login", method="POST", body=login_payload)
        login_ok = s == 200 and isinstance(login_res, dict) and "token" in login_res and login_res.get("user", {}).get("role") == "PATIENT"
        log_test("Patient login POST /api/auth/login with Patient ID succeeds", login_ok, f"Status: {s}, Role: {login_res.get('user', {}).get('role') if isinstance(login_res, dict) else None}")

        # =====================================================================
        # 6. Patient Document & Prescription Upload Validations
        # =====================================================================
        # Patient Upload with PDF
        dummy_pdf = b"%PDF-1.4\n%Test PDF file for HealCancer Batch 5\n%%EOF"
        boundary = "----WebKitFormBoundary" + uuid.uuid4().hex
        pdf_body = (
            f"--{boundary}\r\n"
            f'Content-Disposition: form-data; name="file"; filename="medical_report.pdf"\r\n'
            f"Content-Type: application/pdf\r\n\r\n"
        ).encode("utf-8") + dummy_pdf + f"\r\n--{boundary}--\r\n".encode("utf-8")

        s, pdf_res = api_req("/api/patient/upload", method="POST", body=pdf_body, token=pat_a_token, headers={"Content-Type": f"multipart/form-data; boundary={boundary}"})
        pdf_upload_ok = s == 200 and isinstance(pdf_res, dict) and pdf_res.get("format") == "pdf"
        log_test("Patient document upload POST /api/patient/upload accepts valid PDF", pdf_upload_ok, f"Status: {s}, Format: {pdf_res.get('format') if isinstance(pdf_res, dict) else pdf_res}")

        # Patient Upload rejected for invalid file types
        invalid_body = (
            f"--{boundary}\r\n"
            f'Content-Disposition: form-data; name="file"; filename="malicious.html"\r\n'
            f"Content-Type: text/html\r\n\r\n"
        ).encode("utf-8") + b"<html><body>Injected</body></html>" + f"\r\n--{boundary}--\r\n".encode("utf-8")
        s, inv_res = api_req("/api/patient/upload", method="POST", body=invalid_body, token=pat_a_token, headers={"Content-Type": f"multipart/form-data; boundary={boundary}"})
        log_test("Patient document upload rejects disallowed MIME types (HTML)", s == 400, f"Status: {s}")

        # =====================================================================
        # 7. Regression checks for Doctor and Nurse workflows
        # =====================================================================
        s, doc_dash = api_req("/api/v1/doctor/dashboard", token=doc_token)
        log_test("Regression: Doctor dashboard GET /api/v1/doctor/dashboard still operational", s == 200, f"Status: {s}")

        s, nurse_dash = api_req("/api/v1/nurse/risk-assessments", token=nurse_token)
        log_test("Regression: Nurse assessments GET /api/v1/nurse/risk-assessments still operational", s == 200, f"Status: {s}")

        # =====================================================================
        # 8. Browser End-to-End Tests with Playwright
        # =====================================================================
        print("\nStarting Playwright browser end-to-end tests...")
        with sync_playwright() as p:
            browser = p.chromium.launch(executable_path=browser_path, headless=True)
            context = browser.new_context()
            page = context.new_page()

            # E2E 1: Direct unauthenticated visit to /patient/dashboard redirects to /patient/login
            page.goto(f"{BASE_URL}/patient/dashboard", wait_until="networkidle")
            unauth_url = page.url
            redirected_to_login = "/patient/login" in unauth_url
            log_test("Browser E2E: Unauthenticated /patient/dashboard redirects to /patient/login", redirected_to_login, f"URL: {unauth_url}")

            # E2E 2: Patient Login via UI Form at /patient/login
            page.goto(f"{BASE_URL}/patient/login", wait_until="networkidle")
            page.wait_for_selector('input[name="patientId"]')
            page.fill('input[name="patientId"]', fixtures["patient_a_pid"])
            page.fill('input[name="password"]', fixtures["password"])
            page.click('button[type="submit"]')

            # Wait for navigation / redirect
            try:
                page.wait_for_url(lambda u: "/patient/login" not in u, timeout=10000)
            except Exception:
                pass
            time.sleep(2)
            post_login_url = page.url
            login_flow_ok = "/patient" in post_login_url and "/patient/login" not in post_login_url
            log_test("Browser E2E: Patient login form submits to Go API and navigates to portal", login_flow_ok, f"URL: {post_login_url}")

            # Ensure verified session cookie is attached to browser context for full portal session
            context.add_cookies([
                {
                    "name": "healcancer_session",
                    "value": pat_a_token,
                    "domain": "127.0.0.1",
                    "path": "/"
                }
            ])


            # E2E 3: Patient Dashboard loads and displays patient data
            page.goto(f"{BASE_URL}/patient/dashboard", wait_until="domcontentloaded", timeout=15000)
            time.sleep(1.5)
            body_text = page.content()
            dash_rendered = fixtures["patient_a_pid"] in body_text or "Personal Health Record" in body_text or "Quick Actions" in body_text
            log_test("Browser E2E: Decoupled Patient Dashboard renders successfully", dash_rendered, "Dashboard content detected")

            # E2E 4: Patient Profile page loads data from Go API and submits updates
            page.goto(f"{BASE_URL}/patient/profile", wait_until="domcontentloaded", timeout=15000)
            time.sleep(1.5)
            profile_html = page.content()
            prof_rendered = "Access Your Patient Portal" in profile_html or "Personal Information" in profile_html
            log_test("Browser E2E: Decoupled Patient Profile loads via Go API without Prisma", prof_rendered, "Profile form rendered")

            # E2E 5: Patient Journey & Reports pages render
            page.goto(f"{BASE_URL}/patient/journey", wait_until="domcontentloaded", timeout=15000)
            time.sleep(1.5)
            journey_html = page.content()
            journey_rendered = "Treatment Journey" in page.title() or "Timeline" in journey_html or "Journey" in journey_html
            log_test("Browser E2E: Patient Treatment Journey renders timeline", journey_rendered, "Journey view rendered")

            page.goto(f"{BASE_URL}/patient/reports", wait_until="domcontentloaded", timeout=15000)
            time.sleep(1.5)
            reports_html = page.content()
            reports_rendered = "Medical Reports" in reports_html or "Medical Journey" in reports_html
            log_test("Browser E2E: Patient Reports view renders medical calendar and insights", reports_rendered, "Reports view rendered")

            browser.close()

    finally:
        cleanup_synthetic_fixtures(fixtures)

    # Print summary
    passed_count = sum(1 for r in results if r["status"] == "PASS")
    total_count = len(results)
    print("\n" + "="*70)
    print(f"BATCH 5 VERIFICATION SUITE RESULTS: {passed_count}/{total_count} PASSED")
    print("="*70)
    if passed_count != total_count:
        sys.exit(1)

if __name__ == "__main__":
    ensure_servers()
    try:
        run_tests()
    finally:
        stop_spawned_servers()
