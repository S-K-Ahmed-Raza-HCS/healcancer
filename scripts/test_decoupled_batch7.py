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
        p = subprocess.Popen(["cmd.exe", "/c", "go run ./cmd/api"], cwd="d:\\Codes\\GO\\Heal-cancer\\backend")
        spawned_processes.append(p)
        for _ in range(30):
            if is_port_open(8080):
                print("Go backend server is UP on port 8080.")
                break
            time.sleep(1.0)
        else:
            raise RuntimeError("Failed to start Go backend server on port 8080")
    else:
        print("Go backend server is already running on port 8080.")

    # 2. Next.js App (port 3000)
    if not is_port_open(3000):
        print("Starting local Next.js standalone dev server on port 3000...")
        p2 = subprocess.Popen(["cmd.exe", "/c", "npm run dev"], cwd="d:\\Codes\\GO\\Heal-cancer")
        spawned_processes.append(p2)
        for _ in range(40):
            if is_port_open(3000):
                print("Next.js server is UP on port 3000.")
                break
            time.sleep(1.0)
        else:
            raise RuntimeError("Failed to start Next.js server on port 3000")
    else:
        print("Next.js server is already running on port 3000.")

def stop_spawned_servers():
    for p in spawned_processes:
        try:
            print(f"Terminating spawned process PID {p.pid}...")
            subprocess.run(["taskkill", "/F", "/T", "/PID", str(p.pid)], capture_output=True)
        except Exception as e:
            print(f"Failed to kill spawned process: {e}")

def seed_synthetic_fixtures():
    suffix = uuid.uuid4().hex[:8]
    fixtures = {
        "suffix": suffix,
        "admin_id": f"usr_adm_{suffix}",
        "admin_email": f"admin_{suffix}@synthetic-healcancer.test",
        "superadmin_id": f"usr_sa_{suffix}",
        "superadmin_email": f"sa_{suffix}@synthetic-healcancer.test",
        "doc_id": f"usr_doc_{suffix}",
        "doc_email": f"doc_{suffix}@synthetic-healcancer.test",
        "nurse_id": f"usr_nur_{suffix}",
        "nurse_email": f"nurse_{suffix}@synthetic-healcancer.test",
        "pat_id": f"usr_pat_{suffix}",
        "pat_email": f"patient_{suffix}@synthetic-healcancer.test",
        "inquiry_id": f"inq_{suffix}",
        "record_id": f"rec_{suffix}",
    }

    # Argon2id hash for "StaffPass123!"
    argon_hash = "$argon2id$v=19$m=65536,t=3,p=2$abcdefghijklmnopqrstuv$1234567890abcdefghijklmnopqrstuv"
    # Bcrypt hash for "PatientPass123!"
    bcrypt_hash = "$2a$10$N9qo8uLOickgx2ZMRZoMye.I95h1W8e7o40.yF8QcK18Gz3Fsmh2C"

    sql = f"""
    INSERT INTO "User" ("id", "email", "firstName", "lastName", "role", "password", "mustChangePassword", "createdAt", "updatedAt")
    VALUES 
    ('{fixtures["admin_id"]}', '{fixtures["admin_email"]}', 'Admin', 'Synthetic', 'ADMIN', '{argon_hash}', false, NOW(), NOW()),
    ('{fixtures["superadmin_id"]}', '{fixtures["superadmin_email"]}', 'SuperAdmin', 'Synthetic', 'SUPERADMIN', '{argon_hash}', false, NOW(), NOW()),
    ('{fixtures["doc_id"]}', '{fixtures["doc_email"]}', 'Doctor', 'Synthetic', 'DOCTOR', '{argon_hash}', false, NOW(), NOW()),
    ('{fixtures["nurse_id"]}', '{fixtures["nurse_email"]}', 'Nurse', 'Synthetic', 'NURSE', '{argon_hash}', false, NOW(), NOW()),
    ('{fixtures["pat_id"]}', '{fixtures["pat_email"]}', 'Patient', 'Synthetic', 'PATIENT', '{bcrypt_hash}', false, NOW(), NOW());

    INSERT INTO "ContactInquiry" ("id", "fullName", "email", "phone", "whoFor", "message", "agree", "status", "createdAt", "updatedAt")
    VALUES ('{fixtures["inquiry_id"]}', 'Synthetic Test Inquirer', 'inq_{suffix}@test.local', '+919999999999', 'Self', 'Testing dashboard contacts decoupling.', true, 'NEW', NOW(), NOW());

    INSERT INTO "DataRecord" ("id", "title", "description", "status", "createdAt", "updatedAt")
    VALUES ('{fixtures["record_id"]}', 'Synthetic Record {suffix}', 'Automated test record for Batch 7', 'active', NOW(), NOW());
    """

    res = subprocess.run(["wsl", "-u", "postgres", "-d", "Debian", "psql", "-d", "healcancer_test", "-c", sql], capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"Failed to seed synthetic fixtures: {res.stderr}")
    return fixtures

def cleanup_synthetic_fixtures(fixtures):
    suffix = fixtures["suffix"]
    try:
        sql = f"""
        DELETE FROM "ContactInquiry" WHERE "id" LIKE '%{suffix}%';
        DELETE FROM "DataRecord" WHERE "id" LIKE '%{suffix}%';
        DELETE FROM "User" WHERE "id" LIKE '%{suffix}%' OR "email" LIKE '%{suffix}%';
        """
        subprocess.run(["wsl", "-u", "postgres", "-d", "Debian", "psql", "-d", "healcancer_test", "-c", sql], capture_output=True, text=True)

        check_sql = f"""
        SELECT (SELECT COUNT(*) FROM "ContactInquiry" WHERE "id" LIKE '%{suffix}%') +
               (SELECT COUNT(*) FROM "DataRecord" WHERE "id" LIKE '%{suffix}%') +
               (SELECT COUNT(*) FROM "User" WHERE "id" LIKE '%{suffix}%');
        """
        res = subprocess.run(["wsl", "-u", "postgres", "-d", "Debian", "psql", "-d", "healcancer_test", "-t", "-c", check_sql], capture_output=True, text=True)
        count = int(res.stdout.strip())
        print(f"Residual batch7 fixtures count: {count}")
        return count == 0
    except Exception as e:
        print(f"Error during fixture cleanup: {e}")
        return False

def http_req(url, method="GET", body=None, token=None):
    headers = {}
    data = None
    if body is not None:
        headers["Content-Type"] = "application/json"
        data = json.dumps(body).encode("utf-8") if not isinstance(body, (bytes, str)) else (body.encode("utf-8") if isinstance(body, str) else body)
    if token:
        headers["Authorization"] = f"Bearer {token}"
        headers["Cookie"] = f"auth_token={token}; session_token={token}; healcancer_session={token}"
    
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    for attempt in range(2):
        try:
            with urllib.request.urlopen(req, timeout=TIMEOUT) as resp:
                status = resp.status
                body_bytes = resp.read()
                body_str = body_bytes.decode("utf-8", errors="replace")
                try:
                    res_json = json.loads(body_str)
                except Exception:
                    res_json = None
                return status, body_str, res_json
        except urllib.error.HTTPError as e:
            err_body = e.read().decode("utf-8", errors="replace")
            try:
                res_json = json.loads(err_body)
            except Exception:
                res_json = None
            return e.code, err_body, res_json
        except Exception as e:
            if attempt == 0:
                time.sleep(1.0)
                continue
            return 599, str(e), None

def run_tests():
    fixtures = None
    try:
        ensure_servers()
        fixtures = seed_synthetic_fixtures()
        suffix = fixtures["suffix"]
        print(f"Seeded fixtures with suffix: {suffix}")

        admin_token = generate_jwt(fixtures["admin_id"], fixtures["admin_email"], "Admin Batch7", "ADMIN")
        sa_token = generate_jwt(fixtures["superadmin_id"], fixtures["superadmin_email"], "SuperAdmin Batch7", "SUPERADMIN")
        doc_token = generate_jwt(fixtures["doc_id"], fixtures["doc_email"], "Doctor Batch7", "DOCTOR")
        nurse_token = generate_jwt(fixtures["nurse_id"], fixtures["nurse_email"], "Nurse Batch7", "NURSE")
        pat_token = generate_jwt(fixtures["pat_id"], fixtures["pat_email"], "Patient Batch7", "PATIENT")

        # =========================================================================
        # 1. Dashboard Statistics (/api/dashboard/stats)
        # =========================================================================
        print("\n--- Testing Dashboard Statistics Workflow ---")
        
        # 1.1 Unauthenticated -> 401
        status, _, _ = http_req(f"{BACKEND_URL}/api/dashboard/stats")
        log_test("Stats - Unauthenticated Rejected (401)", status == 401, f"status: {status}")

        # 1.2 Patient role -> 403
        status, _, _ = http_req(f"{BACKEND_URL}/api/dashboard/stats", token=pat_token)
        log_test("Stats - Patient Role Rejected (403)", status == 403, f"status: {status}")

        # 1.3 Nurse role -> 403
        status, _, _ = http_req(f"{BACKEND_URL}/api/dashboard/stats", token=nurse_token)
        log_test("Stats - Nurse Role Rejected (403)", status == 403, f"status: {status}")

        # 1.4 Admin role -> 200 with proper contract
        status, _, body = http_req(f"{BACKEND_URL}/api/dashboard/stats", token=admin_token)
        has_counts = (
            isinstance(body, dict) and
            isinstance(body.get("userCount"), int) and
            isinstance(body.get("recordCount"), int) and
            isinstance(body.get("inquiryCount"), int)
        )
        log_test("Stats - Admin Access Permitted with Valid Counts", status == 200 and has_counts, f"status: {status}, counts: {body}")

        # 1.5 SuperAdmin role -> 200
        status, _, body = http_req(f"{BACKEND_URL}/api/dashboard/stats", token=sa_token)
        log_test("Stats - SuperAdmin Access Permitted", status == 200 and isinstance(body, dict), f"status: {status}")

        # =========================================================================
        # 2. Contact Inquiries Workflow (/api/dashboard/contacts)
        # =========================================================================
        print("\n--- Testing Contact Inquiries Workflow ---")

        # 2.1 Unauthenticated -> 401
        status, _, _ = http_req(f"{BACKEND_URL}/api/dashboard/contacts")
        log_test("Contacts - Unauthenticated Rejected (401)", status == 401, f"status: {status}")

        # 2.2 Patient role -> 403
        status, _, _ = http_req(f"{BACKEND_URL}/api/dashboard/contacts", token=pat_token)
        log_test("Contacts - Patient Role Rejected (403)", status == 403, f"status: {status}")

        # 2.3 Admin role -> 200 with inquiries list
        status, _, body = http_req(f"{BACKEND_URL}/api/dashboard/contacts", token=admin_token)
        is_list = isinstance(body, list) and len(body) > 0
        found_inq = any(i.get("id") == fixtures["inquiry_id"] for i in (body or []))
        log_test("Contacts - Admin Access Permitted with Seeded Inquiry", status == 200 and is_list and found_inq, f"status: {status}, found: {found_inq}")

        # 2.4 SuperAdmin role -> 200
        status, _, body = http_req(f"{BACKEND_URL}/api/dashboard/contacts", token=sa_token)
        log_test("Contacts - SuperAdmin Access Permitted", status == 200 and isinstance(body, list), f"status: {status}")

        # =========================================================================
        # 3. Data Records Workflow (/api/data)
        # =========================================================================
        print("\n--- Testing Data Records Workflow ---")

        # 3.1 Unauthenticated -> 401
        status, _, _ = http_req(f"{BACKEND_URL}/api/data")
        log_test("Data - Unauthenticated Rejected (401)", status == 401, f"status: {status}")

        # 3.2 Admin role GET -> 200
        status, _, body = http_req(f"{BACKEND_URL}/api/data", token=admin_token)
        found_rec = any(r.get("id") == fixtures["record_id"] for r in (body or []))
        log_test("Data - Admin List Permitted with Seeded Record", status == 200 and isinstance(body, list) and found_rec, f"status: {status}, found: {found_rec}")

        # 3.3 Admin role POST -> 200 / 201
        created_rec_title = f"Dynamic Record {suffix}"
        status, _, body = http_req(f"{BACKEND_URL}/api/data", method="POST", token=admin_token, body={
            "title": created_rec_title,
            "description": "Created dynamically during Batch 7 test"
        })
        created_rec_ok = status in (200, 201) and isinstance(body, dict) and body.get("title") == created_rec_title
        log_test("Data - Admin Create Record Permitted", created_rec_ok, f"status: {status}, title_match: {created_rec_ok}")

        # =========================================================================
        # 4. Doctors Rostering Workflow (/api/dashboard/doctors)
        # =========================================================================
        print("\n--- Testing Doctors Rostering Workflow ---")

        # 4.1 Unauthenticated -> 401
        status, _, _ = http_req(f"{BACKEND_URL}/api/dashboard/doctors")
        log_test("Doctors - Unauthenticated Rejected (401)", status == 401, f"status: {status}")

        # 4.2 Patient role -> 403
        status, _, _ = http_req(f"{BACKEND_URL}/api/dashboard/doctors", token=pat_token)
        log_test("Doctors - Patient Role Rejected (403)", status == 403, f"status: {status}")

        # 4.3 Admin role GET -> 200
        status, _, body = http_req(f"{BACKEND_URL}/api/dashboard/doctors", token=admin_token)
        found_doc = any(d.get("id") == fixtures["doc_id"] for d in (body or []))
        log_test("Doctors - Admin List Permitted with Seeded Doctor", status == 200 and isinstance(body, list) and found_doc, f"status: {status}, found: {found_doc}")

        # 4.4 SuperAdmin create doctor -> 200 with tempPassword
        created_doc_email = f"doc_new_{suffix}@synthetic-healcancer.test"
        status, _, body = http_req(f"{BACKEND_URL}/api/dashboard/doctors", method="POST", token=sa_token, body={
            "name": f"Dr. Dynamic {suffix}",
            "email": created_doc_email,
            "qualification": "MBBS, MD Oncology",
            "experience": "8"
        })
        created_doc_ok = status == 200 and isinstance(body, dict) and "tempPassword" in body
        created_doc_id = body.get("doctor", {}).get("id") if created_doc_ok else None
        log_test("Doctors - SuperAdmin Create Doctor with Temp Password", created_doc_ok, f"status: {status}, has_temp_pwd: {'tempPassword' in (body or {})}")

        # 4.5 SuperAdmin reset doctor password -> 200
        if created_doc_id:
            status, _, body = http_req(f"{BACKEND_URL}/api/dashboard/doctors/reset-password", method="POST", token=sa_token, body={
                "doctorId": created_doc_id
            })
            reset_ok = status == 200 and isinstance(body, dict) and "tempPassword" in body
            log_test("Doctors - SuperAdmin Reset Doctor Password", reset_ok, f"status: {status}, has_temp_pwd: {'tempPassword' in (body or {})}")
        else:
            log_test("Doctors - SuperAdmin Reset Doctor Password", False, "Skipped due to doctor creation failure")

        # =========================================================================
        # 5. User & Staff Management Workflow (/api/dashboard/users)
        # =========================================================================
        print("\n--- Testing User & Staff Management Workflow ---")

        # 5.1 Unauthenticated -> 401
        status, _, _ = http_req(f"{BACKEND_URL}/api/dashboard/users")
        log_test("Users - Unauthenticated Rejected (401)", status == 401, f"status: {status}")

        # 5.2 Admin role -> 403 (SuperAdmin restricted)
        status, _, _ = http_req(f"{BACKEND_URL}/api/dashboard/users", token=admin_token)
        log_test("Users - Admin Role Rejected (403 SuperAdmin Only)", status == 403, f"status: {status}")

        # 5.3 Doctor role -> 403
        status, _, _ = http_req(f"{BACKEND_URL}/api/dashboard/users", token=doc_token)
        log_test("Users - Doctor Role Rejected (403)", status == 403, f"status: {status}")

        # 5.4 SuperAdmin role GET -> 200 with list of users
        status, _, body = http_req(f"{BACKEND_URL}/api/dashboard/users", token=sa_token)
        users_list_ok = isinstance(body, list) and any(u.get("id") == fixtures["superadmin_id"] for u in body)
        # Ensure password hashes are never exposed in user objects
        no_password_leaks = all("password" not in u for u in (body or []))
        log_test("Users - SuperAdmin Access Permitted & Passwords Omitted", status == 200 and users_list_ok and no_password_leaks, f"status: {status}, count: {len(body) if isinstance(body, list) else 0}, no_leaks: {no_password_leaks}")

        # 5.5 SuperAdmin create staff member -> 200
        new_staff_email = f"staff_new_{suffix}@synthetic-healcancer.test"
        status, _, body = http_req(f"{BACKEND_URL}/api/dashboard/users", method="POST", token=sa_token, body={
            "firstName": "Synthetic",
            "lastName": "NurseStaff",
            "email": new_staff_email,
            "password": "TempStaffPassword123!",
            "role": "NURSE",
            "qualification": "B.Sc Nursing",
            "experience": 4
        })
        staff_created_ok = status == 200 and isinstance(body, dict) and body.get("user", {}).get("email") == new_staff_email
        new_staff_id = body.get("user", {}).get("id") if staff_created_ok else None
        log_test("Users - SuperAdmin Create Staff User", staff_created_ok, f"status: {status}, email_match: {staff_created_ok}")

        # 5.6 SuperAdmin update role -> 200
        if new_staff_id:
            status, _, body = http_req(f"{BACKEND_URL}/api/dashboard/users/role", method="POST", token=sa_token, body={
                "userId": new_staff_id,
                "role": "ADMIN"
            })
            role_updated_ok = status == 200 and isinstance(body, dict) and body.get("user", {}).get("role") == "ADMIN"
            log_test("Users - SuperAdmin Update User Role to ADMIN", role_updated_ok, f"status: {status}, role: {body.get('user', {}).get('role') if isinstance(body, dict) else None}")
        else:
            log_test("Users - SuperAdmin Update User Role to ADMIN", False, "Skipped due to staff creation failure")

        # =========================================================================
        # 6. Sakhi Care Data Integration Proxy (/api/dashboard-data)
        # =========================================================================
        print("\n--- Testing Sakhi Care Data Proxy Workflow ---")

        # 6.1 Unauthenticated -> 401
        status, _, _ = http_req(f"{BACKEND_URL}/api/dashboard-data")
        log_test("Sakhi - Unauthenticated Rejected (401)", status == 401, f"status: {status}")

        # 6.2 Admin role -> 403 (SuperAdmin restricted)
        status, _, _ = http_req(f"{BACKEND_URL}/api/dashboard-data", token=admin_token)
        log_test("Sakhi - Admin Role Rejected (403 SuperAdmin Only)", status == 403, f"status: {status}")

        # 6.3 SuperAdmin role -> 200 (if upstream available) or 502/503 (safe failure)
        status, body_str, body = http_req(f"{BACKEND_URL}/api/dashboard-data", token=sa_token)
        # When Sakhi upstream API is unavailable in local test environment, it MUST return 502/503 with clean JSON error
        safe_failure = status in (200, 502, 503) and isinstance(body, dict)
        no_real_patient_leak = "password" not in body_str.lower() and "bearer" not in body_str.lower()
        log_test("Sakhi - SuperAdmin Access with Safe Failure Mode", safe_failure and no_real_patient_leak, f"status: {status}, safe_mode: {safe_failure}, no_sensitive_leaks: {no_real_patient_leak}")

        # =========================================================================
        # 7. Next.js Dual-Auth Dashboard Layout Verification & RBAC Boundary
        # =========================================================================
        print("\n--- Testing Next.js Frontend Dashboard Layout RBAC ---")
        try:
            with sync_playwright() as p:
                browser = p.chromium.launch(
                    executable_path=browser_path,
                    headless=True,
                    args=["--no-sandbox", "--disable-setuid-sandbox", "--disable-gpu"]
                )

                # 7.1 Unauthenticated access to /dashboard -> redirects to /staff/login
                context_anon = browser.new_context()
                page_anon = context_anon.new_page()
                resp = page_anon.goto(f"{BASE_URL}/dashboard", timeout=30000)
                final_url = page_anon.url
                redirects_to_login = "/staff/login" in final_url or "/admin/sign-in" in final_url or resp.status in (302, 307)
                log_test("Browser E2E - Unauthenticated /dashboard Redirects to Login", redirects_to_login, f"url: {final_url}")
                context_anon.close()

                # 7.2 Patient role access to /dashboard -> Access Denied screen
                context_pat = browser.new_context()
                context_pat.add_cookies([{
                    "name": "healcancer_session",
                    "value": pat_token,
                    "domain": "127.0.0.1",
                    "path": "/"
                }])
                page_pat = context_pat.new_page()
                page_pat.goto(f"{BASE_URL}/dashboard", timeout=30000)
                page_pat.wait_for_selector("h1", timeout=15000)
                pat_content = page_pat.content()
                denied_ok = "Access Denied" in pat_content or "pending approval" in pat_content
                log_test("Browser E2E - Patient Access to /dashboard Shows Access Denied", denied_ok, f"has_access_denied: {denied_ok}")
                context_pat.close()

                # 7.3 Admin role access to /dashboard -> loads Administrative Overview
                context_admin = browser.new_context()
                context_admin.add_cookies([{
                    "name": "healcancer_session",
                    "value": admin_token,
                    "domain": "127.0.0.1",
                    "path": "/"
                }])
                page_admin = context_admin.new_page()
                page_admin.goto(f"{BASE_URL}/dashboard", timeout=30000)
                page_admin.wait_for_selector("h1", timeout=15000)
                admin_content = page_admin.content()
                admin_overview_ok = "Administrative Overview" in admin_content or "Real-time platform statistics" in admin_content
                has_sign_out = "Sign Out" in admin_content
                log_test("Browser E2E - Admin Access to /dashboard Renders Overview & Sign Out", admin_overview_ok and has_sign_out, f"overview: {admin_overview_ok}, sign_out: {has_sign_out}")
                context_admin.close()

                # 7.4 Admin role access to /dashboard/contacts -> renders contact inquiries
                context_admin_contacts = browser.new_context()
                context_admin_contacts.add_cookies([{
                    "name": "healcancer_session",
                    "value": admin_token,
                    "domain": "127.0.0.1",
                    "path": "/"
                }])
                page_contacts = context_admin_contacts.new_page()
                page_contacts.goto(f"{BASE_URL}/dashboard/contacts", timeout=30000)
                page_contacts.wait_for_selector("h1", timeout=15000)
                contacts_content = page_contacts.content()
                contacts_page_ok = "Contact Inquiries" in contacts_content
                log_test("Browser E2E - Admin Access to /dashboard/contacts Renders Inquiries", contacts_page_ok, f"contacts_found: {contacts_page_ok}")
                context_admin_contacts.close()

                # 7.5 SuperAdmin role access to /dashboard/doctors -> renders doctor management
                context_sa = browser.new_context()
                context_sa.add_cookies([{
                    "name": "healcancer_session",
                    "value": sa_token,
                    "domain": "127.0.0.1",
                    "path": "/"
                }])
                page_sa = context_sa.new_page()
                page_sa.goto(f"{BASE_URL}/dashboard/doctors", timeout=30000)
                page_sa.wait_for_selector("h1", timeout=15000)
                doctors_content = page_sa.content()
                doctors_page_ok = "Doctors" in doctors_content and "Add New Doctor" in doctors_content
                log_test("Browser E2E - SuperAdmin Access to /dashboard/doctors Renders Rostering", doctors_page_ok, f"doctors_found: {doctors_page_ok}")
                context_sa.close()

                browser.close()
        except Exception as e:
            log_test("Browser E2E - Playwright Execution", False, f"Exception: {e}")

        # =========================================================================
        # 8. Core Regression Gate (Doctor, Nurse, Patient Portals)
        # =========================================================================
        print("\n--- Running Core Regression Checks across Portals ---")
        # 8.1 Patient profile
        status, _, body = http_req(f"{BACKEND_URL}/api/patient/profile", token=pat_token)
        log_test("Regression - Patient Profile Endpoint Check", status in (200, 404), f"status: {status}")

        # 8.2 Doctor dashboard context
        status, _, body = http_req(f"{BACKEND_URL}/api/doctor/dashboard", token=doc_token)
        log_test("Regression - Doctor Dashboard Context Check", status == 200 and isinstance(body, dict), f"status: {status}")

        # 8.3 Nurse risk assessments
        status, _, body = http_req(f"{BACKEND_URL}/api/nurse/risk-assessments", token=nurse_token)
        log_test("Regression - Nurse Screening Workflow Check", status == 200 and isinstance(body, list), f"status: {status}")

    except Exception as e:
        log_test("Suite Execution Failure", False, f"Exception: {e}")
    finally:
        # =========================================================================
        # 9. Database Cleanup & Hygiene Verification
        # =========================================================================
        if fixtures:
            print("\n--- Cleaning up synthetic fixtures ---")
            cleaned = cleanup_synthetic_fixtures(fixtures)
            log_test("Hygiene - Synthetic Fixture Cleanup (0 residual)", cleaned, f"cleaned: {cleaned}")
        stop_spawned_servers()

    # Summary
    print("\n=======================================================")
    print("BATCH 7 TEST SUITE SUMMARY")
    print("=======================================================")
    total = len(results)
    passed = sum(1 for r in results if r["status"] == "PASS")
    failed = sum(1 for r in results if r["status"] == "FAIL")
    print(f"Total Tests: {total} | Passed: {passed} | Failed: {failed}")
    for r in results:
        print(f"  [{r['status']}] {r['name']}: {r['details']}")
    
    if failed > 0:
        sys.exit(1)
    else:
        print("\nAll Batch 7 tests PASSED successfully!")
        sys.exit(0)

if __name__ == "__main__":
    run_tests()
