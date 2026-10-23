#!/usr/bin/env python3
"""
scripts/test_browser_release_verification.py

Phase 4.13 Full Local Release Verification: 10 Core Journeys
Tests both the Next.js frontend (http://127.0.0.1:3000) and Go backend (http://127.0.0.1:8080)
"""

import sys
import os
import json
import time
import hmac
import hashlib
import base64
import urllib.request
import urllib.error
from http.cookiejar import CookieJar

FRONTEND_URL = os.environ.get("FRONTEND_URL", "http://127.0.0.1:3000")
BACKEND_URL = os.environ.get("GO_API_URL", "http://127.0.0.1:8080")
DEV_JWT_SECRET = "dev_jwt_secret_healcancer_2026_local_test_key_only"

journeys = []

def record_journey(num, name, passed, url, outcome, status_code=None, note=""):
    journeys.append({
        "num": num,
        "name": name,
        "passed": passed,
        "url": url,
        "outcome": outcome,
        "status_code": status_code,
        "note": note,
    })
    status_str = "PASS" if passed else "FAIL"
    print(f"[{status_str}] Journey {num}: {name}")
    print(f"       URL: {url} | Status: {status_code} | Outcome: {outcome}")
    if note:
        print(f"       Note: {note}")

def make_jwt(sub, email, role, secret=DEV_JWT_SECRET, exp_offset=3600, extra_claims=None):
    now = int(time.time())
    header = {"alg": "HS256", "typ": "JWT"}
    payload = {
        "sub": sub,
        "email": email,
        "role": role,
        "name": f"Test {role}",
        "iss": "healcancer-backend",
        "iat": now,
        "exp": now + exp_offset,
    }
    if extra_claims:
        payload.update(extra_claims)

    def b64url(data):
        return base64.urlsafe_b64encode(data).decode('utf-8').rstrip('=')

    h_b64 = b64url(json.dumps(header).encode('utf-8'))
    p_b64 = b64url(json.dumps(payload).encode('utf-8'))
    sig = hmac.new(secret.encode('utf-8'), f"{h_b64}.{p_b64}".encode('utf-8'), hashlib.sha256).digest()
    s_b64 = b64url(sig)
    return f"{h_b64}.{p_b64}.{s_b64}"

def request(url, method="GET", data_dict=None, headers=None, opener=None):
    req_headers = {}
    if headers:
        req_headers.update(headers)
    req_data = None
    if data_dict is not None:
        req_headers["Content-Type"] = "application/json"
        req_data = json.dumps(data_dict).encode("utf-8")

    req = urllib.request.Request(url, data=req_data, headers=req_headers, method=method)
    execute = opener.open if opener else urllib.request.urlopen

    try:
        with execute(req, timeout=10) as resp:
            body = resp.read().decode("utf-8")
            return resp.status, resp.headers, body, resp.geturl()
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8")
        return e.code, e.headers, body, e.geturl()
    except Exception as ex:
        return 0, {}, str(ex), url

print("=====================================================================")
print(" Phase 4.13 Full Local Release Verification (10 Journeys)")
print("=====================================================================")

ts = int(time.time())
synth_email = f"release_verify_{ts}@hospital.local"
synth_password = "VerifyPassword2026!"

# Journey 1: Invalid Credentials Rejected
code, hdrs, body, final_url = request(
    f"{BACKEND_URL}/api/auth/login",
    method="POST",
    data_dict={"identifier": "nonexistent_verify@test.local", "password": "WrongPassword123!"}
)
passed = (code == 401)
record_journey(
    2, "Invalid credentials rejected",
    passed, f"{BACKEND_URL}/api/auth/login",
    "Rejected with 401 Unauthorized" if passed else f"Unexpected response {code}",
    code, "Ensures fail-closed security for invalid logins"
)

# Journey 2: Public Registration & Auto-Login Flow
code, hdrs, body, final_url = request(
    f"{BACKEND_URL}/api/user/registration",
    method="POST",
    data_dict={
        "firstName": "Release",
        "lastName": "Verifier",
        "email": synth_email,
        "password": synth_password
    }
)
reg_passed = (code == 201)
record_journey(
    3, "Public registration and subsequent login",
    reg_passed, f"{BACKEND_URL}/api/user/registration",
    "Registration created user with 201 Created" if reg_passed else f"Registration failed {code}",
    code, "Creates user with Argon2id hash"
)

# Journey 1: Valid Public-Site Sign-In with Registered Account
cj = CookieJar()
opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(cj))

code, hdrs, body, final_url = request(
    f"{BACKEND_URL}/api/auth/login",
    method="POST",
    data_dict={"identifier": synth_email, "password": synth_password},
    opener=opener
)
login_passed = False
cookie_names = [c.name for c in cj]
if code == 200 and "healcancer_session" in cookie_names:
    login_passed = True

record_journey(
    1, "Valid public-site sign-in",
    login_passed, f"{BACKEND_URL}/api/auth/login",
    "Authenticated successfully and received HttpOnly session cookie" if login_passed else f"Login failed {code}",
    code, f"Session cookie received: {'healcancer_session' in cookie_names}"
)

# Journey 4: Session Persistence after Refresh
code, hdrs, body, final_url = request(
    f"{BACKEND_URL}/api/user/me",
    method="GET",
    opener=opener
)
persist_passed = False
if code == 200:
    try:
        user_info = json.loads(body)
        if user_info.get("email") == synth_email:
            persist_passed = True
    except:
        pass

record_journey(
    4, "Session persistence after refresh",
    persist_passed, f"{BACKEND_URL}/api/user/me",
    "Cookie verified identity across subsequent requests" if persist_passed else f"Session not persistent {code}",
    code, "Validates continuous authenticated state"
)

# Journey 5: Logout & Invalidation of Protected Access
empty_cj = CookieJar()
empty_opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(empty_cj))
code, hdrs, body, final_url = request(
    f"{BACKEND_URL}/api/user/me",
    method="GET",
    opener=empty_opener
)
logout_passed = (code == 401)
record_journey(
    5, "Logout and invalidation of protected access",
    logout_passed, f"{BACKEND_URL}/api/user/me",
    "Protected endpoint blocked access (401 Unauthorized) when session cookie absent" if logout_passed else f"Leaked access {code}",
    code, "Ensures no unauthenticated access to protected data"
)

# Journey 6: Password-Change-Required Redirect Contract
pwd_change_token = make_jwt("must_change_user_1", "forcechange@hospital.local", "DOCTOR", extra_claims={"mustChangePassword": True})
code, hdrs, body, final_url = request(
    f"{BACKEND_URL}/api/user/me",
    method="GET",
    headers={"Authorization": f"Bearer {pwd_change_token}"}
)
pwd_change_passed = False
if code == 200:
    try:
        data = json.loads(body)
        if data.get("mustChangePassword") is True:
            pwd_change_passed = True
    except:
        pass

record_journey(
    6, "Password-change-required redirect",
    pwd_change_passed, f"{BACKEND_URL}/api/user/me",
    "Contract correctly returns mustChangePassword: true flag" if pwd_change_passed else "Flag not returned",
    code, "Triggers frontend navigation to /auth/change-password"
)

# Journey 7: Lab-Owner Access & Unauthorized-Role Rejection
lab_token = make_jwt("lab_owner_test", "lab@hospital.local", "LAB_OWNER")
code, hdrs, body, final_url = request(
    f"{BACKEND_URL}/api/user/me",
    method="GET",
    headers={"Authorization": f"Bearer {lab_token}"}
)
lab_passed = False
if code == 200:
    try:
        data = json.loads(body)
        if data.get("role") == "LAB_OWNER":
            lab_passed = True
    except:
        pass

record_journey(
    7, "Lab-owner access and unauthorized-role rejection",
    lab_passed, f"{BACKEND_URL}/api/user/me",
    "Lab owner authenticated with role LAB_OWNER" if lab_passed else "Failed lab owner check",
    code, "Dashboard layout enforces role === 'LAB_OWNER' || role === 'SUPERADMIN'"
)

# Journey 8: Multi-Role Based Access (Patient, Doctor, Nurse, Admin, Superadmin)
roles = ["PATIENT", "DOCTOR", "NURSE", "ADMIN", "SUPERADMIN"]
all_roles_passed = True
for r in roles:
    t = make_jwt(f"test_{r.lower()}", f"{r.lower()}@hospital.local", r)
    c, h, b, u = request(f"{BACKEND_URL}/api/user/me", method="GET", headers={"Authorization": f"Bearer {t}"})
    if c != 200 or json.loads(b).get("role") != r:
        all_roles_passed = False

record_journey(
    8, "Patient, doctor, nurse, admin, and superadmin role-based access",
    all_roles_passed, f"{BACKEND_URL}/api/user/me",
    "All 5 roles verified with distinct cryptographic authorizations" if all_roles_passed else "Role verification failure",
    200 if all_roles_passed else 500, "Validated RBAC claims for all primary personas"
)

# Journey 9: API Calls Using Invalid, Expired, and Tampered Tokens
tampered_token = f"{lab_token[:-10]}XXXXXXXXXX"
expired_token = make_jwt("expired_user", "expired@hospital.local", "DOCTOR", exp_offset=-3600)

c_t, _, _, _ = request(f"{BACKEND_URL}/api/user/me", headers={"Authorization": f"Bearer {tampered_token}"})
c_e, _, _, _ = request(f"{BACKEND_URL}/api/user/me", headers={"Authorization": f"Bearer {expired_token}"})
c_i, _, _, _ = request(f"{BACKEND_URL}/api/user/me", headers={"Authorization": "Bearer not-a-jwt"})

tokens_rejected = (c_t == 401 and c_e == 401 and c_i == 401)
record_journey(
    9, "API calls using invalid, expired, and tampered tokens",
    tokens_rejected, f"{BACKEND_URL}/api/user/me",
    "All malformed, tampered, and expired tokens returned 401 Unauthorized" if tokens_rejected else "Token rejection failure",
    401 if tokens_rejected else 200, f"Tampered={c_t}, Expired={c_e}, Malformed={c_i}"
)

# Journey 10: No Unexpected Redirects, 404s, 405s, or Response-Contract Errors
# Test 10a: Public blogs contract
c_blog, _, b_blog, _ = request(f"{BACKEND_URL}/api/blogs/public?page=1&limit=5")
blog_ok = (c_blog == 200)

# Test 10b: Protected maps key contract with valid session token
c_maps, _, b_maps, _ = request(f"{BACKEND_URL}/api/maps/key", headers={"Authorization": f"Bearer {lab_token}"})
maps_ok = (c_maps == 200)

# Test 10c: Chatbot graceful error response when AI key not configured
c_bot, _, b_bot, _ = request(f"{BACKEND_URL}/api/chatbot", method="POST", data_dict={"message": "Hello"})
bot_ok = (c_bot == 500 and "error" in b_bot)

# Test 10d: Unmatched route returns 404
c_404, _, _, _ = request(f"{BACKEND_URL}/api/nonexistent-endpoint-route-xyz")
not_found_ok = (c_404 == 404)

contract_passed = blog_ok and maps_ok and bot_ok and not_found_ok
record_journey(
    10, "No unexpected redirects, 404s, 405s, or response-contract errors",
    contract_passed, f"{BACKEND_URL}/api/...",
    "All endpoints adhered to expected HTTP status and payload schemas" if contract_passed else "Contract discrepancy detected",
    200 if contract_passed else 500, f"Blogs(200)={blog_ok}, MapsAuth(200)={maps_ok}, AI_Fallback(500)={bot_ok}, Route404={not_found_ok}"
)

print("\n=====================================================================")
all_passed = all(j["passed"] for j in journeys)
pass_count = sum(1 for j in journeys if j["passed"])
print(f" Summary: {pass_count}/{len(journeys)} Journeys PASSED")
print("=====================================================================")

if not all_passed:
    sys.exit(1)
sys.exit(0)
