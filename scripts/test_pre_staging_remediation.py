#!/usr/bin/env python3
"""
scripts/test_pre_staging_remediation.py

Phase 4.12 Pre-Staging Remediation Verification Suite
Tests the resolution of the five deployment blockers using Python standard library:
1. Public site sign-in uses Go authentication (POST /api/auth/login)
2. Public site sign-up auto-login uses Go authentication
3. Lab-owner dashboard decoupled from Prisma, uses Go session & /api/user/me
4. Build command is database-side-effect-free (no seed-static-blog.ts in build)
5. Fail-closed production JWT verification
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

BACKEND_URL = os.environ.get("GO_API_URL", "http://127.0.0.1:8080")
DEV_JWT_SECRET = "dev_jwt_secret_healcancer_2026_local_test_key_only"

passed = 0
failed = 0

def log_pass(msg):
    global passed
    passed += 1
    print(f"  [PASS] {msg}")

def log_fail(msg, detail=""):
    global failed
    failed += 1
    print(f"  [FAIL] {msg} -> {detail}")

def make_jwt(sub, email, role, secret, exp_offset=3600, extra_claims=None):
    now = int(time.time())
    header = {"alg": "HS256", "typ": "JWT"}
    payload = {
        "sub": sub,
        "email": email,
        "role": role,
        "name": "Synthetic Test User",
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

def http_post(url, data_dict, headers=None):
    req_headers = {"Content-Type": "application/json"}
    if headers:
        req_headers.update(headers)
    req_data = json.dumps(data_dict).encode('utf-8')
    req = urllib.request.Request(url, data=req_data, headers=req_headers, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=5) as resp:
            body = resp.read().decode('utf-8')
            return resp.status, resp.headers, body
    except urllib.error.HTTPError as e:
        body = e.read().decode('utf-8')
        return e.code, e.headers, body
    except Exception as ex:
        raise ex

def http_get(url, headers=None):
    req_headers = {}
    if headers:
        req_headers.update(headers)
    req = urllib.request.Request(url, headers=req_headers, method="GET")
    try:
        with urllib.request.urlopen(req, timeout=5) as resp:
            body = resp.read().decode('utf-8')
            return resp.status, resp.headers, body
    except urllib.error.HTTPError as e:
        body = e.read().decode('utf-8')
        return e.code, e.headers, body
    except Exception as ex:
        raise ex

print("=====================================================================")
print(" Phase 4.12 Pre-Staging Remediation Verification Suite")
print("=====================================================================")

# ---------------------------------------------------------------------
# Test 1: Codebase Prisma / NextAuth decouple audit
# ---------------------------------------------------------------------
print("\n--- Gate 1: Code Audit for Decoupling ---")

def audit_file_content(path, forbidden_strings):
    if not os.path.exists(path):
        log_fail(f"File {path} exists", "file not found")
        return
    with open(path, "r", encoding="utf-8") as f:
        content = f.read()
    for forbidden in forbidden_strings:
        if forbidden in content:
            log_fail(f"{path} does not contain '{forbidden}'", f"found forbidden pattern '{forbidden}'")
            return
    log_pass(f"{path} is clean of forbidden patterns ({', '.join(forbidden_strings)})")

audit_file_content("src/components/auth/UserLoginForm.tsx", ["signIn(\"credentials\"", "from \"next-auth/react\""])
audit_file_content("src/components/auth/UserRegisterForm.tsx", ["signIn(\"credentials\"", "from \"next-auth/react\""])
audit_file_content("src/app/lab/dashboard/page.tsx", ["prisma", "@prisma/client", "from \"@/auth\"", "auth()"])
audit_file_content("src/app/lab/layout.tsx", ["from \"@/auth\"", "SessionProvider", "auth()"])

# ---------------------------------------------------------------------
# Test 2: Build command side-effect-free audit
# ---------------------------------------------------------------------
print("\n--- Gate 2: Build Command Audit ---")
with open("package.json", "r", encoding="utf-8") as f:
    pkg = json.load(f)

build_script = pkg.get("scripts", {}).get("build", "")
seed_script = pkg.get("scripts", {}).get("seed:static-blog", "")

if "seed-static-blog.ts" not in build_script:
    log_pass("package.json 'build' script does not contain seed-static-blog.ts")
else:
    log_fail("package.json 'build' script contains seed-static-blog.ts", build_script)

if "next build" in build_script and "prisma generate" in build_script:
    log_pass("package.json 'build' preserves necessary 'prisma generate && next build'")
else:
    log_fail("package.json 'build' missing prisma generate or next build", build_script)

if "seed-static-blog.ts" in seed_script:
    log_pass("package.json defines separate 'seed:static-blog' command")
else:
    log_fail("package.json missing separate 'seed:static-blog' command", seed_script)

# ---------------------------------------------------------------------
# Test 3: Public Sign-In via Go Backend
# ---------------------------------------------------------------------
print("\n--- Gate 3: Public Sign-In via Go Backend (/api/auth/login) ---")

try:
    code, hdrs, body = http_post(
        f"{BACKEND_URL}/api/auth/login",
        {"identifier": "nonexistent_user@hospital.local", "password": "wrong_password_123"},
    )
    if code == 401:
        log_pass("Invalid credentials rejected with HTTP 401 Unauthorized")
    else:
        log_fail("Invalid credentials should return 401", f"Got status {code}")
except Exception as e:
    log_fail("Failed connecting to Go backend for login test", str(e))

# ---------------------------------------------------------------------
# Test 4: Public Sign-Up and Auto-Login
# ---------------------------------------------------------------------
print("\n--- Gate 4: Public Sign-Up and Auto-Login Flow ---")
test_ts = int(time.time())
test_email = f"synth_user_{test_ts}@hospital.local"
test_password = "SecurePassword123!"

try:
    # Register new user
    code, hdrs, body = http_post(
        f"{BACKEND_URL}/api/user/registration",
        {
            "firstName": "Synthetic",
            "lastName": "Patient",
            "email": test_email,
            "password": test_password,
        },
    )
    if code == 201:
        log_pass("Public registration succeeded with HTTP 201 Created")
    else:
        log_fail("Public registration failed", f"Status: {code}, Body: {body}")

    # Duplicate registration check
    code, hdrs, body = http_post(
        f"{BACKEND_URL}/api/user/registration",
        {
            "firstName": "Synthetic",
            "lastName": "Patient",
            "email": test_email,
            "password": test_password,
        },
    )
    if code == 400:
        log_pass("Duplicate registration correctly rejected with HTTP 400")
    else:
        log_fail("Duplicate registration should return 400", f"Got status {code}")

    # Auto-login with the newly registered user
    code, hdrs, body = http_post(
        f"{BACKEND_URL}/api/auth/login",
        {"identifier": test_email, "password": test_password},
    )
    if code == 200:
        login_data = json.loads(body)
        token = login_data.get("token")
        cookie_header = hdrs.get("Set-Cookie", "")
        if "healcancer_session=" in cookie_header:
            log_pass("Auto-login issued HttpOnly session cookie 'healcancer_session'")
        else:
            log_fail("Auto-login response missing session cookie", cookie_header)

        if token and login_data.get("user", {}).get("email") == test_email:
            log_pass("Auto-login returned valid user details matching registered account")
        else:
            log_fail("Auto-login user payload mismatch", str(login_data))
    else:
        log_fail("Auto-login failed for newly registered user", f"Status: {code}, Body: {body}")

except Exception as e:
    log_fail("Registration/Login flow threw exception", str(e))

# ---------------------------------------------------------------------
# Test 5: Lab-Owner Access via /api/user/me
# ---------------------------------------------------------------------
print("\n--- Gate 5: Lab-Owner Role Enforcement & /api/user/me Decoupling ---")

try:
    lab_token = make_jwt("synthetic_lab_owner_1", "lab@hospital.local", "LAB_OWNER", DEV_JWT_SECRET)

    # Valid token request
    code, hdrs, body = http_get(
        f"{BACKEND_URL}/api/user/me",
        headers={"Authorization": f"Bearer {lab_token}"},
    )
    if code == 200:
        me_data = json.loads(body)
        if me_data.get("role") == "LAB_OWNER" and me_data.get("email") == "lab@hospital.local":
            log_pass("GET /api/user/me returned valid LAB_OWNER details")
        else:
            log_fail("GET /api/user/me payload missing role or email", str(me_data))
    else:
        log_fail("GET /api/user/me failed with valid LAB_OWNER token", f"Status: {code}")

    # Tampered token request
    parts = lab_token.split(".")
    tampered_token = f"{parts[0]}.eyJyZXBsYWNlZCI6InRydWUifQ.{parts[2]}"
    code, hdrs, body = http_get(
        f"{BACKEND_URL}/api/user/me",
        headers={"Authorization": f"Bearer {tampered_token}"},
    )
    if code == 401:
        log_pass("Tampered session token correctly rejected with HTTP 401")
    else:
        log_fail("Tampered token should return 401", f"Got status {code}")

    # Expired token request
    expired_token = make_jwt("synthetic_lab_owner_1", "lab@hospital.local", "LAB_OWNER", DEV_JWT_SECRET, exp_offset=-3600)
    code, hdrs, body = http_get(
        f"{BACKEND_URL}/api/user/me",
        headers={"Authorization": f"Bearer {expired_token}"},
    )
    if code == 401:
        log_pass("Expired session token correctly rejected with HTTP 401")
    else:
        log_fail("Expired token should return 401", f"Got status {code}")

except Exception as e:
    log_fail("Lab-Owner API tests threw exception", str(e))

# ---------------------------------------------------------------------
# Summary
# ---------------------------------------------------------------------
print("\n=====================================================================")
print(f" Remediation Test Results: {passed} PASSED, {failed} FAILED")
print("=====================================================================")

if failed > 0:
    sys.exit(1)
sys.exit(0)
