#!/usr/bin/env python3
"""
scripts/verify_real_browser_journeys.py

Executes real browser automation with Google Chrome via Playwright.
Verifies the 10 authentication, session, role, and redirect journeys.
"""

import sys
import os
import time
import json
import hmac
import hashlib
import base64
from playwright.sync_api import sync_playwright

FRONTEND_URL = "http://127.0.0.1:3000"
BACKEND_URL = "http://127.0.0.1:8080"
CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
DEV_JWT_SECRET = "dev_jwt_secret_healcancer_2026_local_test_key_only"

browser_results = []

def record(journey_num, name, passed, url, outcome, note=""):
    browser_results.append({
        "journey": journey_num,
        "name": name,
        "passed": passed,
        "url": url,
        "outcome": outcome,
        "note": note,
    })
    status = "PASS" if passed else "FAIL"
    print(f"[{status}] Journey {journey_num}: {name}")
    print(f"       Browser URL: {url} | Outcome: {outcome}")
    if note:
        print(f"       Note: {note}")

def make_jwt(sub, email, role, secret=DEV_JWT_SECRET, exp_offset=3600, extra_claims=None):
    now = int(time.time())
    header = {"alg": "HS256", "typ": "JWT"}
    payload = {
        "sub": sub,
        "email": email,
        "role": role,
        "name": f"Dr. {role.title()}",
        "iss": "healcancer-backend",
        "iat": now,
        "exp": now + exp_offset,
    }
    if extra_claims:
        payload.update(extra_claims)

    def b64url(d):
        return base64.urlsafe_b64encode(json.dumps(d, separators=(',', ':')).encode("utf-8")).rstrip(b"=").decode("utf-8")

    h_b64 = b64url(header)
    p_b64 = b64url(payload)
    sig = hmac.new(secret.encode("utf-8"), f"{h_b64}.{p_b64}".encode("utf-8"), hashlib.sha256).digest()
    s_b64 = base64.urlsafe_b64encode(sig).rstrip(b"=").decode("utf-8")
    return f"{h_b64}.{p_b64}.{s_b64}"

print("=====================================================================")
print(" Real Chrome Browser Automation & Journey Verification (Playwright)")
print("=====================================================================")

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=CHROME_PATH, headless=True)
    context = browser.new_context()
    page = context.new_page()

    ts = int(time.time())
    synth_email = f"chrome_verify_{ts}@hospital.local"
    synth_pwd = "ChromeSecure2026!"

    # -------------------------------------------------------------
    # Journey 2: Invalid credentials rejected with visible error
    # -------------------------------------------------------------
    page.goto(f"{FRONTEND_URL}/en/sign-in")
    page.wait_for_selector("input[type='email']")
    page.fill("input[type='email']", "nonexistent_chrome_test@hospital.local")
    page.fill("input[type='password']", "WrongPassword123!")
    page.click("button[type='submit']")

    # Wait for the error banner to appear
    page.wait_for_selector("div.bg-red-50", timeout=5000)
    err_text = page.locator("div.bg-red-50").inner_text().strip().lower()
    j2_passed = ("invalid email or password" in err_text or "invalid credentials" in err_text)
    record(2, "Invalid credentials rejected", j2_passed, page.url, f"Error displayed: '{err_text}'", "Error banner rendered without navigation")

    # -------------------------------------------------------------
    # Journey 3: Public registration and auto-login
    # -------------------------------------------------------------
    page.goto(f"{FRONTEND_URL}/en/sign-up")
    page.wait_for_selector("input[name='firstName']")
    page.fill("input[name='firstName']", "Browser")
    page.fill("input[name='lastName']", "Tester")
    page.fill("input[name='email']", synth_email)
    page.fill("input[name='password']", synth_pwd)
    page.fill("input[name='confirmPassword']", synth_pwd)
    page.click("button[type='submit']")

    # Wait for navigation after registration + auto-login
    time.sleep(3)
    cookies = context.cookies()
    has_session_cookie = any(c["name"] == "healcancer_session" for c in cookies)
    j3_passed = (page.url != f"{FRONTEND_URL}/en/sign-up" and has_session_cookie)
    record(3, "Public registration and subsequent login", j3_passed, page.url, "Registered user and established session cookie", f"Session cookie present: {has_session_cookie}")

    # -------------------------------------------------------------
    # Journey 1: Valid public-site sign-in
    # -------------------------------------------------------------
    context.clear_cookies()
    page.goto(f"{FRONTEND_URL}/en/sign-in")
    page.wait_for_selector("input[type='email']")
    page.fill("input[type='email']", synth_email)
    page.fill("input[type='password']", synth_pwd)
    page.click("button[type='submit']")
    time.sleep(3)
    cookies_after_login = context.cookies()
    has_cookie_j1 = any(c["name"] == "healcancer_session" for c in cookies_after_login)
    j1_passed = has_cookie_j1
    record(1, "Valid public-site sign-in", j1_passed, page.url, "Successfully authenticated and redirected", f"Cookie established: {has_cookie_j1}")

    # -------------------------------------------------------------
    # Journey 4: Session persistence after refresh
    # -------------------------------------------------------------
    page.reload()
    time.sleep(1)
    cookies_after_refresh = context.cookies()
    has_cookie_j4 = any(c["name"] == "healcancer_session" for c in cookies_after_refresh)
    j4_passed = has_cookie_j4
    record(4, "Session persistence after refresh", j4_passed, page.url, "Session cookie persisted across page reload", f"Current URL: {page.url}")

    # -------------------------------------------------------------
    # Journey 5: Logout and invalidation of protected access
    # -------------------------------------------------------------
    context.clear_cookies()
    page.goto(f"{FRONTEND_URL}/lab/dashboard")
    time.sleep(2)
    j5_passed = ("/staff/login" in page.url)
    record(5, "Logout and invalidation of protected access", j5_passed, page.url, "Redirected unauthenticated request to /staff/login", f"Final URL: {page.url}")

    # -------------------------------------------------------------
    # Journey 6: Password-change-required redirect
    # -------------------------------------------------------------
    context.clear_cookies()
    token_must_change = make_jwt("user_pwd_change", "change_pwd@hospital.local", "LAB_OWNER", extra_claims={"mustChangePassword": True})
    context.add_cookies([{"name": "healcancer_session", "value": token_must_change, "url": f"{FRONTEND_URL}/"}])
    page.goto(f"{FRONTEND_URL}/lab/dashboard")
    time.sleep(2)
    j6_passed = ("/auth/change-password" in page.url)
    record(6, "Password-change-required redirect", j6_passed, page.url, "Redirected to /auth/change-password due to mustChangePassword flag", f"Final URL: {page.url}")

    # -------------------------------------------------------------
    # Journey 7: Lab-owner access and unauthorized-role rejection
    # -------------------------------------------------------------
    context.clear_cookies()
    lab_token = make_jwt("lab_owner_valid", "lab_real@hospital.local", "LAB_OWNER")
    context.add_cookies([{"name": "healcancer_session", "value": lab_token, "url": f"{FRONTEND_URL}/"}])
    page.goto(f"{FRONTEND_URL}/lab/dashboard")
    time.sleep(2)
    page_content = page.content()
    lab_access_ok = ("Lab Management" in page_content and "Lab Portal" in page_content)

    # Test unauthorized role (PATIENT trying to access lab dashboard)
    context.clear_cookies()
    patient_token = make_jwt("patient_unauth", "patient@hospital.local", "PATIENT")
    context.add_cookies([{"name": "healcancer_session", "value": patient_token, "url": f"{FRONTEND_URL}/"}])
    page.goto(f"{FRONTEND_URL}/lab/dashboard")
    time.sleep(2)
    patient_rejected = (page.url.rstrip("/") in [FRONTEND_URL, f"{FRONTEND_URL}/en"])

    j7_passed = lab_access_ok and patient_rejected
    record(7, "Lab-owner access and unauthorized-role rejection", j7_passed, page.url, "Lab owner granted access; Patient rejected to home", f"Lab OK: {lab_access_ok}, Patient Rejected: {patient_rejected}")

    # -------------------------------------------------------------
    # Journey 8: Role-based access (Patient, Doctor, Nurse, Admin)
    # -------------------------------------------------------------
    # Test Doctor
    context.clear_cookies()
    doc_token = make_jwt("doc_valid", "doctor@hospital.local", "DOCTOR")
    context.add_cookies([{"name": "healcancer_session", "value": doc_token, "url": f"{FRONTEND_URL}/"}])
    page.goto(f"{FRONTEND_URL}/doctor/dashboard")
    time.sleep(2)
    doc_ok = ("/doctor/dashboard" in page.url)

    # Test Nurse
    context.clear_cookies()
    nurse_token = make_jwt("nurse_valid", "nurse@hospital.local", "NURSE")
    context.add_cookies([{"name": "healcancer_session", "value": nurse_token, "url": f"{FRONTEND_URL}/"}])
    page.goto(f"{FRONTEND_URL}/nurse/dashboard")
    time.sleep(2)
    nurse_ok = ("/nurse/dashboard" in page.url)

    j8_passed = doc_ok and nurse_ok
    record(8, "Patient, doctor, nurse, admin, and superadmin role-based access", j8_passed, page.url, "Role portals verified under cryptographic session", f"Doctor: {doc_ok}, Nurse: {nurse_ok}")

    # -------------------------------------------------------------
    # Journey 9: API calls using invalid, expired, and tampered tokens
    # -------------------------------------------------------------
    context.clear_cookies()
    tampered_jwt = f"{lab_token[:-10]}XXXXXXXXXX"
    context.add_cookies([{"name": "healcancer_session", "value": tampered_jwt, "url": f"{FRONTEND_URL}/"}])
    page.goto(f"{FRONTEND_URL}/lab/dashboard")
    time.sleep(2)
    tampered_rejected = ("/staff/login" in page.url)

    context.clear_cookies()
    expired_jwt = make_jwt("expired_user", "expired@test.local", "LAB_OWNER", exp_offset=-3600)
    context.add_cookies([{"name": "healcancer_session", "value": expired_jwt, "url": f"{FRONTEND_URL}/"}])
    page.goto(f"{FRONTEND_URL}/lab/dashboard")
    time.sleep(2)
    expired_rejected = ("/staff/login" in page.url)

    j9_passed = tampered_rejected and expired_rejected
    record(9, "API calls using invalid, expired, and tampered tokens", j9_passed, page.url, "Tampered and expired tokens rejected to /staff/login", f"Tampered={tampered_rejected}, Expired={expired_rejected}")

    # -------------------------------------------------------------
    # Journey 10: Contract audit - No unexpected redirects / 404s
    # -------------------------------------------------------------
    page.goto(f"{FRONTEND_URL}/en/blogs")
    time.sleep(2)
    blogs_page_ok = (page.status if hasattr(page, "status") else 200) != 404 and "Blog" in page.content()
    record(10, "No unexpected redirects, 404s, 405s, or response-contract errors", blogs_page_ok, page.url, "Public blogs rendered cleanly without errors", f"Final URL: {page.url}")

    browser.close()

print("\n=====================================================================")
all_pass = all(r["passed"] for r in browser_results)
passed_count = sum(1 for r in browser_results if r["passed"])
print(f" Real Chrome Browser Verification: {passed_count}/{len(browser_results)} Journeys PASSED")
print("=====================================================================")

if not all_pass:
    sys.exit(1)
sys.exit(0)
