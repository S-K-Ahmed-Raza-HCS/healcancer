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

def generate_jwt(user_id, email, name, role, must_change=False):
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
                break
            time.sleep(0.5)
        else:
            raise RuntimeError("Go backend failed to start on port 8080.")
    else:
        print("Go backend already running on port 8080.")

    # 2. Next.js Standalone (port 3000)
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
    nurse_user_id = f"usr_nurse_b4_{suffix}"
    nurse_email = f"nurse.b4.{suffix}@hospital.test"
    patient_id = f"pat_b4_{suffix}"
    risk_id = f"risk_b4_{suffix}"
    # bcrypt hash for 'NursePass123!'
    bcrypt_pass = "$2b$10$0Iv17GtqZ4BkJvSMpyMbo.qKj2eVfUJGvqH.HUATEwQhkwL0H/kNi"

    sql = f"""
    \\set ON_ERROR_STOP on
    INSERT INTO "User" ("id", "email", "password", "firstName", "lastName", "role", "mustChangePassword", "createdAt", "updatedAt")
    VALUES ('{nurse_user_id}', '{nurse_email}', '{bcrypt_pass}', 'Florence', 'Nightingale', 'NURSE', false, NOW(), NOW());

    INSERT INTO "Patient" ("id", "patientId", "name", "password", "createdAt", "updatedAt")
    VALUES ('{patient_id}', 'P-B4-{suffix.upper()}', 'Synthetic Screening Patient B4', '{bcrypt_pass}', NOW(), NOW());

    INSERT INTO "RiskAssessment" ("id", "name", "age", "phone", "gender", "answers", "bucket", "score", "reasons", "recommendedAction", "email", "status", "createdAt", "updatedAt")
    VALUES ('{risk_id}', 'Synthetic Screening Patient B4', 55, '+919876543210', 'WOMEN', '{{"q1": true, "q2": "lump_present", "q3": "blood_discharge"}}', 'HIGH', 9, '["Palpable breast lump", "Bloody nipple discharge"]', 'Urgent Oncologist Referral', 'patient.b4.{suffix}@hospital.test', 0, NOW(), NOW());
    """
    res = subprocess.run(["wsl", "-u", "postgres", "-d", "Debian", "psql", "-d", "healcancer_test"], input=sql, text=True, capture_output=True)
    if res.returncode != 0:
        raise RuntimeError(f"Failed to seed synthetic fixtures: {res.stderr}")

    return {
        "suffix": suffix,
        "nurse_user_id": nurse_user_id,
        "nurse_email": nurse_email,
        "nurse_password": "NursePass123!",
        "patient_id": patient_id,
        "risk_id": risk_id
    }

def cleanup_synthetic_fixtures(fixtures):
    try:
        n_id = fixtures["nurse_user_id"]
        p_id = fixtures["patient_id"]
        r_id = fixtures["risk_id"]
        sql = f"""
        DELETE FROM "RiskAssessment" WHERE "id" = '{r_id}';
        DELETE FROM "Patient" WHERE "id" = '{p_id}';
        DELETE FROM "User" WHERE "id" = '{n_id}';
        """
        subprocess.run(["wsl", "-u", "postgres", "-d", "Debian", "psql", "-d", "healcancer_test"], input=sql, text=True, capture_output=True)
    except Exception as e:
        print(f"Warning during fixture cleanup: {e}")

def get_assessment_status_from_db(risk_id):
    sql = f"SELECT \"status\" FROM \"RiskAssessment\" WHERE \"id\" = '{risk_id}';"
    res = subprocess.run(["wsl", "-u", "postgres", "-d", "Debian", "psql", "-d", "healcancer_test", "-t", "-A", "-c", sql], capture_output=True, text=True)
    return int(res.stdout.strip())

def reset_assessment_status(risk_id, status=0):
    sql = f"UPDATE \"RiskAssessment\" SET \"status\" = {status} WHERE \"id\" = '{risk_id}';"
    subprocess.run(["wsl", "-u", "postgres", "-d", "Debian", "psql", "-d", "healcancer_test", "-c", sql], capture_output=True, text=True)

def test_nurse_api_endpoints(fixtures):
    print("\n=======================================================")
    print("1. Nurse Portal API Verification (via Next.js Proxy -> Go)")
    print("=======================================================")

    nurse_jwt = generate_jwt(fixtures["nurse_user_id"], fixtures["nurse_email"], "Florence Nightingale", "NURSE")
    doctor_jwt = generate_jwt("usr_doc_test", "doc.test@hospital.test", "Dr. Oncologist", "DOCTOR")
    patient_jwt = generate_jwt("usr_pat_test", "pat.test@hospital.test", "Patient Jane", "PATIENT")
    admin_jwt = generate_jwt("usr_admin_test", "admin.test@hospital.test", "Admin Bob", "ADMIN")
    superadmin_jwt = generate_jwt("usr_sa_test", "sa.test@hospital.test", "Super Admin", "SUPERADMIN")

    def make_req(path, method="GET", body=None, token=None, base_override=None):
        base = base_override or BASE_URL
        url = f"{base}{path}"
        data = json.dumps(body).encode("utf-8") if body else None
        headers = {"Content-Type": "application/json"}
        if token:
            headers["Authorization"] = f"Bearer {token}"
        req = urllib.request.Request(url, data=data, headers=headers, method=method)
        try:
            with urllib.request.urlopen(req, timeout=TIMEOUT) as resp:
                status = resp.status
                body_bytes = resp.read()
                try:
                    parsed = json.loads(body_bytes.decode("utf-8"))
                except Exception:
                    parsed = body_bytes.decode("utf-8")
                return status, parsed
        except urllib.error.HTTPError as e:
            err_body = e.read().decode("utf-8", errors="ignore")
            return e.code, err_body
        except Exception as e:
            return 500, str(e)

    # 1. GET /api/nurse/risk-assessments
    # 1a. Unauthenticated -> 401 on Go Backend
    code_be, _ = make_req("/api/nurse/risk-assessments", base_override=BACKEND_URL)
    log_test("1a. GET /api/nurse/risk-assessments Unauthenticated", code_be == 401, f"HTTP {code_be}")

    # 1b. Patient -> 403
    code, _ = make_req("/api/nurse/risk-assessments", token=patient_jwt)
    log_test("1b. GET /api/nurse/risk-assessments Patient Forbidden", code == 403, f"HTTP {code}")

    # 1c. Doctor -> 403
    code, _ = make_req("/api/nurse/risk-assessments", token=doctor_jwt)
    log_test("1c. GET /api/nurse/risk-assessments Doctor Forbidden", code == 403, f"HTTP {code}")

    # 1d. Nurse -> 200 (contains seeded risk record)
    code, data = make_req("/api/nurse/risk-assessments", token=nurse_jwt)
    has_seeded = isinstance(data, list) and any(r.get("id") == fixtures["risk_id"] for r in data)
    log_test("1d. GET /api/nurse/risk-assessments Nurse Authorized", code == 200 and has_seeded, f"HTTP {code}, Seeded Record Present: {has_seeded}")

    # 1e. Admin -> 200
    code, _ = make_req("/api/nurse/risk-assessments", token=admin_jwt)
    log_test("1e. GET /api/nurse/risk-assessments Admin Authorized", code == 200, f"HTTP {code}")

    # 1f. SuperAdmin -> 200
    code, _ = make_req("/api/nurse/risk-assessments", token=superadmin_jwt)
    log_test("1f. GET /api/nurse/risk-assessments SuperAdmin Authorized", code == 200, f"HTTP {code}")

    # 1g. /api/v1/nurse/risk-assessments Alias Parity
    code, _ = make_req("/api/v1/nurse/risk-assessments", token=nurse_jwt)
    log_test("1g. GET /api/v1/nurse/risk-assessments Alias Nurse Authorized", code == 200, f"HTTP {code}")

    code, _ = make_req("/api/v1/nurse/risk-assessments", token=doctor_jwt)
    log_test("1h. GET /api/v1/nurse/risk-assessments Alias Doctor Forbidden", code == 403, f"HTTP {code}")

    # 2. PATCH /api/nurse/update-risk-status
    # 2a. Unauthenticated -> 401
    code, _ = make_req("/api/nurse/update-risk-status", method="PATCH", body={"status": 1})
    log_test("2a. PATCH /api/nurse/update-risk-status Unauthenticated", code == 401, f"HTTP {code}")

    # 2b. Patient -> 403
    code, _ = make_req("/api/nurse/update-risk-status", method="PATCH", body={"riskId": fixtures["risk_id"], "status": 1}, token=patient_jwt)
    log_test("2b. PATCH /api/nurse/update-risk-status Patient Forbidden", code == 403, f"HTTP {code}")

    # 2c. Doctor -> 403
    code, _ = make_req("/api/nurse/update-risk-status", method="PATCH", body={"riskId": fixtures["risk_id"], "status": 1}, token=doctor_jwt)
    log_test("2c. PATCH /api/nurse/update-risk-status Doctor Forbidden", code == 403, f"HTTP {code}")

    # 2d. Missing ID or status -> 400
    code, _ = make_req("/api/nurse/update-risk-status", method="PATCH", body={"status": 1}, token=nurse_jwt)
    log_test("2d. PATCH /api/nurse/update-risk-status Missing ID", code == 400, f"HTTP {code}")

    code, _ = make_req("/api/nurse/update-risk-status", method="PATCH", body={"riskId": fixtures["risk_id"]}, token=nurse_jwt)
    log_test("2e. PATCH /api/nurse/update-risk-status Missing Status", code == 400, f"HTTP {code}")

    # 2f. Out of range status (<0 or >2) -> 400
    code, _ = make_req("/api/nurse/update-risk-status", method="PATCH", body={"riskId": fixtures["risk_id"], "status": 99}, token=nurse_jwt)
    log_test("2f. PATCH /api/nurse/update-risk-status Invalid Status (99)", code == 400, f"HTTP {code}")

    code, _ = make_req("/api/nurse/update-risk-status", method="PATCH", body={"riskId": fixtures["risk_id"], "status": -1}, token=nurse_jwt)
    log_test("2g. PATCH /api/nurse/update-risk-status Invalid Status (-1)", code == 400, f"HTTP {code}")

    # 2h. Nonexistent ID -> 404
    non_existent = str(uuid.uuid4())
    code, _ = make_req("/api/nurse/update-risk-status", method="PATCH", body={"riskId": non_existent, "status": 1}, token=nurse_jwt)
    log_test("2h. PATCH /api/nurse/update-risk-status Nonexistent ID", code == 404, f"HTTP {code}")

    # 2i. Valid status update 0 -> 1 ("Mark Contacted")
    code, data = make_req("/api/nurse/update-risk-status", method="PATCH", body={"riskId": fixtures["risk_id"], "status": 1}, token=nurse_jwt)
    db_status_1 = get_assessment_status_from_db(fixtures["risk_id"])
    log_test("2i. PATCH /api/nurse/update-risk-status Transition 0 -> 1 (Contacted)", code == 200 and db_status_1 == 1, f"HTTP {code}, DB Status: {db_status_1}")

    # 2j. Valid status update 1 -> 2 ("Escalate Case")
    code, data = make_req("/api/nurse/update-risk-status", method="POST", body={"id": fixtures["risk_id"], "status": 2}, token=nurse_jwt)
    db_status_2 = get_assessment_status_from_db(fixtures["risk_id"])
    log_test("2j. POST /api/nurse/update-risk-status Transition 1 -> 2 (Escalated)", code == 200 and db_status_2 == 2, f"HTTP {code}, DB Status: {db_status_2}")

    # 2k. /api/v1/nurse/update-risk-status Alias Parity
    reset_assessment_status(fixtures["risk_id"], 0)
    code, _ = make_req("/api/v1/nurse/update-risk-status", method="PATCH", body={"riskId": fixtures["risk_id"], "status": 1}, token=nurse_jwt)
    db_status_v1 = get_assessment_status_from_db(fixtures["risk_id"])
    log_test("2k. PATCH /api/v1/nurse/update-risk-status Alias Nurse Authorized", code == 200 and db_status_v1 == 1, f"HTTP {code}, DB Status: {db_status_v1}")

    # 2l. Server Action Parity /api/actions/risk/update-status
    reset_assessment_status(fixtures["risk_id"], 1)
    code, data = make_req("/api/actions/risk/update-status", method="POST", body={"id": fixtures["risk_id"], "status": 2}, token=nurse_jwt)
    db_status_sa = get_assessment_status_from_db(fixtures["risk_id"])
    success = isinstance(data, dict) and data.get("success") is True
    log_test("2l. POST /api/actions/risk/update-status Server Action Parity", code == 200 and success and db_status_sa == 2, f"HTTP {code}, Success: {success}, DB Status: {db_status_sa}")

    # 2m. /api/v1/actions/risk/update-status Alias Parity
    code, data = make_req("/api/v1/actions/risk/update-status", method="POST", body={"id": fixtures["risk_id"], "status": 1}, token=nurse_jwt)
    db_status_v1_sa = get_assessment_status_from_db(fixtures["risk_id"])
    success = isinstance(data, dict) and data.get("success") is True
    log_test("2m. POST /api/v1/actions/risk/update-status Alias Server Action Parity", code == 200 and success and db_status_v1_sa == 1, f"HTTP {code}, Success: {success}, DB Status: {db_status_v1_sa}")

def test_nurse_route_guards(fixtures):
    print("\n=======================================================")
    print("2. Nurse Dashboard Route Guards (Server-Side Layout Verification)")
    print("=======================================================")

    nurse_jwt = generate_jwt(fixtures["nurse_user_id"], fixtures["nurse_email"], "Florence Nightingale", "NURSE")
    doctor_jwt = generate_jwt("usr_doc_test", "doc.test@hospital.test", "Dr. Oncologist", "DOCTOR")
    patient_jwt = generate_jwt("usr_pat_test", "pat.test@hospital.test", "Patient Jane", "PATIENT")
    nurse_must_change_jwt = generate_jwt(fixtures["nurse_user_id"], fixtures["nurse_email"], "Florence Nightingale", "NURSE", must_change=True)

    class NoRedirect(urllib.request.HTTPRedirectHandler):
        def http_error_302(self, req, fp, code, msg, headers):
            return fp
        def http_error_307(self, req, fp, code, msg, headers):
            return fp

    opener = urllib.request.build_opener(NoRedirect())

    def check_route(cookie=None):
        req = urllib.request.Request(f"{BASE_URL}/nurse/dashboard")
        if cookie:
            req.add_header("Cookie", f"healcancer_session={cookie}")
        try:
            resp = opener.open(req, timeout=TIMEOUT)
            return resp.status, resp.headers.get("Location")
        except urllib.error.HTTPError as e:
            return e.code, e.headers.get("Location")

    # 3a. Unauthenticated -> Redirect to /staff/login
    status, loc = check_route(None)
    is_staff_login = status in [302, 307] and loc is not None and "/staff/login" in loc
    log_test("3a. /nurse/dashboard Unauthenticated Redirects to /staff/login", is_staff_login, f"Status: {status}, Location: {loc}")

    # 3b. Doctor Cookie -> Redirect to /
    status, loc = check_route(doctor_jwt)
    is_root_redirect = status in [302, 307] and loc is not None and loc.rstrip("/") in [BASE_URL, "", "/en", f"{BASE_URL}/en"]
    log_test("3b. /nurse/dashboard Doctor Role Redirects to /", is_root_redirect, f"Status: {status}, Location: {loc}")

    # 3c. Patient Cookie -> Redirect to /
    status, loc = check_route(patient_jwt)
    is_root_redirect_pat = status in [302, 307] and loc is not None and loc.rstrip("/") in [BASE_URL, "", "/en", f"{BASE_URL}/en"]
    log_test("3c. /nurse/dashboard Patient Role Redirects to /", is_root_redirect_pat, f"Status: {status}, Location: {loc}")

    # 3d. Nurse with mustChangePassword: true -> Redirects to /auth/change-password
    status, loc = check_route(nurse_must_change_jwt)
    is_pwd_reset = status in [302, 307] and loc is not None and "/auth/change-password" in loc
    log_test("3d. /nurse/dashboard mustChangePassword Redirects to /auth/change-password", is_pwd_reset, f"Status: {status}, Location: {loc}")

    # 3e. Nurse with valid session -> 200 OK
    nurse_opener = urllib.request.build_opener()
    req = urllib.request.Request(f"{BASE_URL}/nurse/dashboard")
    req.add_header("Cookie", f"healcancer_session={nurse_jwt}")
    try:
        resp = nurse_opener.open(req, timeout=TIMEOUT)
        html = resp.read().decode("utf-8", errors="ignore")
        has_content = "Nurse" in html or "Dashboard" in html
        log_test("3e. /nurse/dashboard Nurse Allowed (HTTP 200)", resp.status == 200 and has_content, f"HTTP {resp.status}, Content Present: {has_content}")
    except Exception as e:
        log_test("3e. /nurse/dashboard Nurse Allowed (HTTP 200)", False, str(e))

def test_nurse_browser_workflows(fixtures):
    print("\n=======================================================")
    print("3. Browser End-to-End Nurse Workflow (Playwright)")
    print("=======================================================")

    reset_assessment_status(fixtures["risk_id"], 0)

    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=browser_path, headless=True)
        context = browser.new_context(viewport={"width": 1280, "height": 900})

        # 4a. Unauthenticated visit -> redirected to /staff/login
        page = context.new_page()
        try:
            page.goto(f"{BASE_URL}/nurse/dashboard", wait_until="networkidle", timeout=15000)
            url_redirected = "/staff/login" in page.url
            log_test("4a. Browser Gate: Unauthenticated /nurse/dashboard -> /staff/login", url_redirected, f"Final URL: {page.url}")
        except Exception as e:
            log_test("4a. Browser Gate: Unauthenticated /nurse/dashboard -> /staff/login", False, str(e))
        page.close()

        # 4b. Form-based Nurse Login at /staff/login
        login_page = context.new_page()
        try:
            login_page.goto(f"{BASE_URL}/staff/login", wait_until="networkidle", timeout=15000)
            login_page.fill('input[name="email"]', fixtures["nurse_email"])
            login_page.fill('input[name="password"]', fixtures["nurse_password"])
            login_page.click('button[type="submit"]')

            # Wait for redirection to /nurse/dashboard
            login_page.wait_for_url("**/nurse/dashboard", timeout=15000)
            at_dashboard = "/nurse/dashboard" in login_page.url
            log_test("4b. Browser Login: Staff Form Login -> /nurse/dashboard", at_dashboard, f"Final URL: {login_page.url}")

            # 4c. Verify Dashboard UI Elements Rendered
            login_page.wait_for_selector("h1:has-text('Nurse')", timeout=10000)
            has_urgent = login_page.locator("text=Urgent Action").count() > 0
            has_total = login_page.locator("text=Total Active").count() > 0
            log_test("4c. Browser UI: Nurse Dashboard Stats Cards Rendered", has_urgent and has_total, "Stats cards rendered")

            # 4d. Verify Synthetic Patient Row in Assessment Table
            login_page.wait_for_selector("text=Synthetic Screening Patient B4", timeout=10000)
            has_patient_row = login_page.locator("text=Synthetic Screening Patient B4").count() > 0
            log_test("4d. Browser UI: Synthetic Risk Assessment Table Row Rendered", has_patient_row, "Seeded risk assessment visible")

            # 4e. Click 'Mark Contacted' button (0 -> 1)
            contact_btn = login_page.locator("tr:has-text('Synthetic Screening Patient B4') button:has-text('Mark Contacted')").first
            if contact_btn.count() > 0:
                contact_btn.click()
                time.sleep(1.0)
                db_st1 = get_assessment_status_from_db(fixtures["risk_id"])
                log_test("4e. Browser Action: Click 'Mark Contacted' updates Status to 1", db_st1 == 1, f"DB Status: {db_st1}")
            else:
                log_test("4e. Browser Action: Click 'Mark Contacted' updates Status to 1", False, "Contact button not found in row")

            # 4f. Switch to 'History' Tab (where status=1 records reside) and Open Detail Modal
            history_tab = login_page.locator("button[role='tab']:has-text('History')").first
            history_tab.click()
            time.sleep(1.0)

            info_btn = login_page.locator("tr:has-text('Synthetic Screening Patient B4') button:has-text('Info')").first
            if info_btn.count() > 0:
                info_btn.click()
                time.sleep(1.0)
                modal_visible = login_page.locator("text=Patient Question Responses").count() > 0 or login_page.locator("text=Highlighted rows below").count() > 0
                log_test("4f. Browser UI: Detail Modal Opens with Answers and Score", modal_visible, "Detail dialog rendered")
                close_btn = login_page.locator("button:has(svg.lucide-x)").first
                if close_btn.count() > 0:
                    close_btn.click()
                    time.sleep(0.5)
            else:
                log_test("4f. Browser UI: Detail Modal Opens with Answers and Score", False, "Info button not found in History row")

            # 4g. Escalate Case (1 -> 2) from History tab
            escalate_btn = login_page.locator("tr:has-text('Synthetic Screening Patient B4') button:has-text('Escalate')").first
            if escalate_btn.count() > 0:
                escalate_btn.click()
                time.sleep(1.0)
                db_st2 = get_assessment_status_from_db(fixtures["risk_id"])
                log_test("4g. Browser Action: Click 'Escalate' in table updates Status to 2", db_st2 == 2, f"DB Status: {db_st2}")

                # Switch to 'Escalated' Tab and verify presence
                escalated_tab = login_page.locator("button[role='tab']:has-text('Escalated')").first
                escalated_tab.click()
                time.sleep(1.0)
                has_escalated_row = login_page.locator("tr:has-text('Synthetic Screening Patient B4')").count() > 0
                log_test("4g2. Browser UI: Escalated Case Appears in Escalated Tab", has_escalated_row, "Escalated row present")
            else:
                log_test("4g. Browser Action: Click 'Escalate' in table updates Status to 2", False, "Escalate button not found in History row")

            # 4h. Sign Out
            sign_out_btn = login_page.locator("button:has-text('Sign Out')").first
            if sign_out_btn.count() > 0:
                sign_out_btn.click()
                login_page.wait_for_url("**/staff/login", timeout=10000)
                signed_out = "/staff/login" in login_page.url
                log_test("4h. Browser Action: Nurse Sign Out redirects to /staff/login", signed_out, f"Final URL: {login_page.url}")
            else:
                log_test("4h. Browser Action: Nurse Sign Out redirects to /staff/login", False, "Sign Out button not found")

        except Exception as e:
            log_test("4x. Browser Workflow Execution Exception", False, str(e))

        login_page.close()
        browser.close()

def check_hygiene():
    try:
        res = subprocess.run(["wsl", "-u", "postgres", "-d", "Debian", "psql", "-d", "healcancer_test", "-t", "-A", "-c", "SELECT count(*) FROM \"User\" WHERE id LIKE 'usr_nurse_b4_%';"], capture_output=True, text=True)
        count_u = int(res.stdout.strip())
        res = subprocess.run(["wsl", "-u", "postgres", "-d", "Debian", "psql", "-d", "healcancer_test", "-t", "-A", "-c", "SELECT count(*) FROM \"RiskAssessment\" WHERE id LIKE 'risk_b4_%';"], capture_output=True, text=True)
        count_r = int(res.stdout.strip())
        res = subprocess.run(["wsl", "-u", "postgres", "-d", "Debian", "psql", "-d", "healcancer_test", "-t", "-A", "-c", "SELECT count(*) FROM \"Patient\" WHERE id LIKE 'pat_b4_%';"], capture_output=True, text=True)
        count_p = int(res.stdout.strip())

        total = count_u + count_r + count_p
        if total == 0:
            print("\n[DB Hygiene] Verified: Exactly 0 test-created synthetic records remain in healcancer_test.")
        else:
            print(f"\n[DB Hygiene] Notice: {total} synthetic records remaining in healcancer_test.")
    except Exception as e:
        print(f"\n[DB Hygiene] Warning: DB hygiene check failed: {e}")

if __name__ == "__main__":
    fixtures = None
    try:
        ensure_servers()
        fixtures = seed_synthetic_fixtures()
        test_nurse_api_endpoints(fixtures)
        test_nurse_route_guards(fixtures)
        test_nurse_browser_workflows(fixtures)
    finally:
        if fixtures:
            cleanup_synthetic_fixtures(fixtures)
        check_hygiene()
        stop_spawned_servers()

    passed = sum(1 for r in results if r["status"] == "PASS")
    total = len(results)
    print("\n=======================================================")
    print(f"Phase 4.7 Nurse Portal Decoupling Suite: {passed}/{total} PASSED")
    print("=======================================================")

    if passed < total:
        sys.exit(1)
