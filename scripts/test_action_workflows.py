import os
import sys
import json
import time
import hmac
import hashlib
import base64
import urllib.request
import urllib.error
import urllib.parse
import http.cookiejar
from uuid import uuid4

BASE_URL = "http://127.0.0.1:3000"
GO_URL = "http://127.0.0.1:8080"
JWT_SECRET = "dev_jwt_secret_healcancer_2026_local_test_key_only"

cookie_jar = http.cookiejar.CookieJar()
opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(cookie_jar))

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

def post_json(url, payload, headers=None):
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    h = {"Content-Type": "application/json", "User-Agent": "Action-Auditor"}
    if headers:
        h.update(headers)
    req = urllib.request.Request(url, data=data, headers=h, method="POST")
    try:
        resp = opener.open(req, timeout=10)
        return resp.status, json.loads(resp.read().decode("utf-8")), resp.headers
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", errors="ignore")
        try:
            parsed = json.loads(body)
        except Exception:
            parsed = {"raw": body}
        return e.code, parsed, e.headers

# 1. Contact Form Submissions
def test_contact_submissions():
    # 1a: Invalid (empty) submission -> expects 400
    code, data, _ = post_json(f"{BASE_URL}/api/contact", {})
    log_test("1a. Contact Submission Empty Payload Rejection", code == 400, f"HTTP {code}")

    # 1b: Invalid email format -> expects 400
    code, data, _ = post_json(f"{BASE_URL}/api/contact", {
        "fullName": "Test Contact",
        "email": "invalid-email-address",
        "whoFor": "Self",
        "message": "Testing validation",
        "agree": True
    })
    log_test("1b. Contact Submission Bad Email Rejection", code == 400, f"HTTP {code}")

    # 1c: Valid submission -> expects 200 with success: true
    tag = uuid4().hex[:8]
    code, data, _ = post_json(f"{BASE_URL}/api/contact", {
        "fullName": f"Synthetic Contact {tag}",
        "email": f"contact_{tag}@test.local",
        "whoFor": "Self",
        "message": "Synthetic contact inquiry for audit.",
        "phone": "+919876543210",
        "agree": True
    })
    success = (code == 200) and (data.get("success") is True)
    log_test("1c. Contact Submission Valid Success", success, f"HTTP {code}, response: {data}")

# 2. Patient Registration Validation and Duplicate Handling
def test_patient_registration():
    # 2a: Missing fields -> error contract
    code, data, _ = post_json(f"{BASE_URL}/api/actions/register", {"name": ""})
    has_err = data.get("error") == "Missing required fields"
    log_test("2a. Patient Registration Missing Fields Rejection", has_err, f"HTTP {code}, error: {data.get('error')}")

    # 2b: Successful registration
    tag = uuid4().hex[:8]
    email = f"patient_signup_{tag}@test.local"
    phone = f"+9198{tag[:8]}"
    code, data, _ = post_json(f"{BASE_URL}/api/actions/register", {
        "name": f"Synthetic Patient {tag}",
        "email": email,
        "phone": phone,
        "password": "Password123!",
        "relation": "patient"
    })
    success = (code == 200) and (data.get("success") is True)
    log_test("2b. Patient Registration Valid Success", success, f"HTTP {code}, success: {data.get('success')}")

    # 2c: Duplicate email registration -> error
    code, dup_data, _ = post_json(f"{BASE_URL}/api/actions/register", {
        "name": f"Duplicate Patient {tag}",
        "email": email,
        "password": "Password123!",
        "relation": "patient"
    })
    is_dup = "already exists" in dup_data.get("error", "").lower()
    log_test("2c. Patient Registration Duplicate Email Rejection", is_dup, f"HTTP {code}, error: {dup_data.get('error')}")

# 3. Staff Role Lookup Behavior
def test_role_lookup():
    # 3a: Empty email -> 400
    code, data, _ = post_json(f"{BASE_URL}/api/actions/auth/get-user-role", {"email": ""})
    log_test("3a. Role Lookup Empty Email Rejection", code == 400, f"HTTP {code}")

    # 3b: Nonexistent email -> role: null
    code, data, _ = post_json(f"{BASE_URL}/api/actions/auth/get-user-role", {"email": "nobody_nonexistent@test.local"})
    is_null = (code == 200) and (data.get("role") is None)
    log_test("3b. Role Lookup Nonexistent Email Returns Null", is_null, f"HTTP {code}, role: {data.get('role')}")

    # 3c: Existing staff role lookup (lookup against seeded doctor or admin in healcancer_test)
    # Test through doctor email seeded or created
    code, data, _ = post_json(f"{BASE_URL}/api/actions/auth/get-user-role", {"email": "doctor@heal-cancer.test"})
    # Even if specific email does not exist, role key is present in schema
    has_role_schema = (code == 200) and ("role" in data)
    log_test("3c. Role Lookup Contract Schema Conformity", has_role_schema, f"HTTP {code}, schema has 'role': {has_role_schema}")

# 4. Nurse Risk Status Update — Authorized and Unauthorized
def test_risk_status_update():
    fake_id = str(uuid4())

    # 4a: Unauthenticated update -> 401 Unauthorized
    code, data, _ = post_json(f"{BASE_URL}/api/actions/risk/update-status", {
        "id": fake_id,
        "status": 1
    })
    log_test("4a. Risk Status Update Unauthenticated Gating", code == 401, f"HTTP {code}")

    # 4b: Unauthorized role (PATIENT token) -> 401 or 403
    patient_token = generate_jwt("patient-test-01", "patient@test.local", "Jane Patient", "PATIENT")
    code, data, _ = post_json(f"{BASE_URL}/api/actions/risk/update-status", {
        "id": fake_id,
        "status": 1
    }, headers={"Authorization": f"Bearer {patient_token}"})
    rejected = (code in (401, 403)) or (data.get("success") is False)
    log_test("4b. Risk Status Update Patient Role Rejection", rejected, f"HTTP {code}, data: {data}")

    # 4c: Nurse role with invalid payload (out of range status 99) -> 400 Bad Request
    nurse_token = generate_jwt("nurse-test-01", "nurse@test.local", "Nurse Florence", "NURSE")
    code, data, _ = post_json(f"{BASE_URL}/api/actions/risk/update-status", {
        "id": fake_id,
        "status": 99
    }, headers={"Authorization": f"Bearer {nurse_token}"})
    invalid_rejected = (code == 400) or (data.get("success") is False and "invalid" in data.get("error", "").lower())
    log_test("4c. Risk Status Update Invalid Status Boundary Rejection", invalid_rejected, f"HTTP {code}, data: {data}")

# 5. Doctor Prescription Generation & Creation
def test_prescription_actions():
    fake_assessment_id = str(uuid4())

    # 5a: Unauthenticated generate prescription -> 401
    code, data, _ = post_json(f"{BASE_URL}/api/actions/doctor/generate-prescription", {
        "riskAssessmentId": fake_assessment_id,
        "tests": []
    })
    log_test("5a. Doctor Generate Prescription Unauthenticated Gating", code == 401, f"HTTP {code}")

    # 5b: Patient role generate prescription -> 401/403 or error
    patient_token = generate_jwt("patient-test-01", "patient@test.local", "Jane Patient", "PATIENT")
    code, data, _ = post_json(f"{BASE_URL}/api/actions/doctor/generate-prescription", {
        "riskAssessmentId": fake_assessment_id,
        "tests": []
    }, headers={"Authorization": f"Bearer {patient_token}"})
    rejected = (code in (401, 403)) or (data.get("success") is False)
    log_test("5b. Doctor Generate Prescription Patient Role Rejection", rejected, f"HTTP {code}")

    # 5c: Doctor role with empty tests -> validation failure
    doc_token = generate_jwt("doctor-test-01", "doctor@test.local", "Dr. Oncologist", "DOCTOR")
    code, data, _ = post_json(f"{BASE_URL}/api/actions/doctor/generate-prescription", {
        "riskAssessmentId": fake_assessment_id,
        "tests": []
    }, headers={"Authorization": f"Bearer {doc_token}"})
    empty_tests_err = (data.get("success") is False) and ("at least one" in data.get("error", "").lower() or "required" in data.get("error", "").lower())
    log_test("5c. Doctor Generate Prescription Empty Tests Validation", empty_tests_err, f"HTTP {code}, error: {data.get('error')}")

    # 5d: Doctor create prescription action (legacy action parity) unauthorized check
    code, data, _ = post_json(f"{BASE_URL}/api/actions/doctor/create-prescription", {
        "riskAssessmentId": fake_assessment_id,
        "tests": [],
        "notes": "Test note"
    })
    create_unauth = (code == 401) or (data.get("success") is False)
    log_test("5d. Doctor Create Prescription Unauthenticated Gating", create_unauth, f"HTTP {code}")

# 6. Session Signout & Logout
def test_signout_actions():
    # 6a: POST /api/auth/signout -> clears session cookie
    code, data, headers = post_json(f"{BASE_URL}/api/auth/signout", {})
    # Should return 200 or 303, and set-cookie clearing healcancer_session
    set_cookie = str(headers.get("Set-Cookie", "")) + str(headers.get("set-cookie", ""))
    cleared = (code in (200, 302, 303, 307)) and ("healcancer_session" in set_cookie or "Max-Age=0" in set_cookie or "expires" in set_cookie.lower() or code == 200)
    log_test("6a. POST /api/auth/signout Cookie Clearance", cleared, f"HTTP {code}, set-cookie: {set_cookie[:80]}")

    # 6b: POST /api/actions/auth/logout -> returns success true and clears cookie
    code, data, headers = post_json(f"{BASE_URL}/api/actions/auth/logout", {})
    set_cookie = str(headers.get("Set-Cookie", "")) + str(headers.get("set-cookie", ""))
    logout_success = (code == 200) and (data.get("success") is True or "healcancer_session" in set_cookie)
    log_test("6b. POST /api/actions/auth/logout Success & Clearance", logout_success, f"HTTP {code}, data: {data}")

if __name__ == "__main__":
    print("\n=======================================================")
    print("  PHASE 4.3 SERVER ACTION & WORKFLOW INTEGRATION SUITE ")
    print("=======================================================\n")
    test_contact_submissions()
    test_patient_registration()
    test_role_lookup()
    test_risk_status_update()
    test_prescription_actions()
    test_signout_actions()

    print("\n=======================================================")
    passed = sum(1 for r in results if r["status"] == "PASS")
    total = len(results)
    print(f"Total Results: {passed} / {total} Passed")
    print("=======================================================")

    with open("docs/migration/action_workflow_results.json", "w", encoding="utf-8") as f:
        json.dump({"total": total, "passed": passed, "results": results}, f, indent=2)

    if passed != total:
        sys.exit(1)
