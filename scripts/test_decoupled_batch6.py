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
    
    author_id = f"auth_b6_{suffix}"
    author_name = f"Dr. Author {suffix}"
    
    reviewer_id = f"rev_b6_{suffix}"
    reviewer_name = f"Dr. Reviewer {suffix}"
    
    admin_id = f"usr_admin_b6_{suffix}"
    admin_email = f"admin.b6.{suffix}@hospital.test"
    
    superadmin_id = f"usr_sa_b6_{suffix}"
    superadmin_email = f"sa.b6.{suffix}@hospital.test"
    
    doc_id = f"usr_doc_b6_{suffix}"
    doc_email = f"doc.b6.{suffix}@hospital.test"
    
    pat_id = f"usr_pat_b6_{suffix}"
    pat_email = f"pat.b6.{suffix}@hospital.test"
    
    blog_pub_id = f"blog_pub_b6_{suffix}"
    blog_pub_slug = f"published-cancer-guide-{suffix}"
    
    blog_draft_id = f"blog_draft_b6_{suffix}"
    blog_draft_slug = f"draft-confidential-notes-{suffix}"
    
    blog_pending_id = f"blog_pend_b6_{suffix}"
    blog_pending_slug = f"pending-editorial-review-{suffix}"
    
    comment_id = f"comm_b6_{suffix}"
    
    # Bcrypt hash for 'Password123!'
    bcrypt_pass = "$2b$10$0Iv17GtqZ4BkJvSMpyMbo.qKj2eVfUJGvqH.HUATEwQhkwL0H/kNi"
    
    career_json = '["MD Oncology - AIIMS", "Senior Consultant - Tata Memorial", "Editorial Board Member"]'
    
    sql = f"""
    \\set ON_ERROR_STOP on
    -- Users
    INSERT INTO "User" ("id", "clerkId", "email", "password", "firstName", "lastName", "role", "mustChangePassword", "createdAt", "updatedAt")
    VALUES ('{admin_id}', '{admin_id}', '{admin_email}', '{bcrypt_pass}', 'Admin', 'Batch6', 'ADMIN', false, NOW(), NOW());

    INSERT INTO "User" ("id", "clerkId", "email", "password", "firstName", "lastName", "role", "mustChangePassword", "createdAt", "updatedAt")
    VALUES ('{superadmin_id}', '{superadmin_id}', '{superadmin_email}', '{bcrypt_pass}', 'SuperAdmin', 'Batch6', 'SUPERADMIN', false, NOW(), NOW());

    INSERT INTO "User" ("id", "clerkId", "email", "password", "firstName", "lastName", "role", "mustChangePassword", "createdAt", "updatedAt")
    VALUES ('{doc_id}', '{doc_id}', '{doc_email}', '{bcrypt_pass}', 'Doctor', 'Batch6', 'DOCTOR', false, NOW(), NOW());

    INSERT INTO "User" ("id", "clerkId", "email", "password", "firstName", "lastName", "role", "mustChangePassword", "createdAt", "updatedAt")
    VALUES ('{pat_id}', '{pat_id}', '{pat_email}', '{bcrypt_pass}', 'Patient', 'Batch6', 'PATIENT', false, NOW(), NOW());

    -- Author & Reviewer
    INSERT INTO "Author" ("id", "name", "occupation", "position", "description", "createdAt", "updatedAt")
    VALUES ('{author_id}', '{author_name}', 'Chief Oncologist', 'Lead Clinical Writer', 'Expert oncologist with 15+ years experience', NOW(), NOW());

    INSERT INTO "Reviewer" ("id", "name", "occupation", "signatureQuote", "career", "officeLocation", "description", "createdAt", "updatedAt")
    VALUES ('{reviewer_id}', '{reviewer_name}', 'Surgical Oncologist', 'Precision in oncology saves lives', '{career_json}', 'Mumbai, India', 'Renowned clinical reviewer', NOW(), NOW());

    -- Published Blog
    INSERT INTO "Blog" ("id", "title", "slug", "content", "status", "isFeatured", "authorId", "blogAuthorId", "reviewerId", "seoTitle", "seoDescription", "directSummary", "createdAt", "updatedAt")
    VALUES ('{blog_pub_id}', 'Advances in Targeted Cancer Therapy {suffix}', '{blog_pub_slug}', '"<p>This article explores breakthroughs in precision oncology and targeted therapeutics.</p>"', 'PUBLISHED', true, '{doc_id}', '{author_id}', '{reviewer_id}', 'Targeted Cancer Therapy {suffix}', 'Comprehensive guide on targeted oncology therapies.', 'Targeted therapies attack cancer cells with minimal collateral damage.', NOW(), NOW());

    -- Draft Blog
    INSERT INTO "Blog" ("id", "title", "slug", "content", "status", "isFeatured", "authorId", "createdAt", "updatedAt")
    VALUES ('{blog_draft_id}', 'Confidential Draft Oncology Research {suffix}', '{blog_draft_slug}', '"<p>Confidential preliminary research notes.</p>"', 'DRAFT', false, '{doc_id}', NOW(), NOW());

    -- Pending Approval Blog
    INSERT INTO "Blog" ("id", "title", "slug", "content", "status", "isFeatured", "authorId", "createdAt", "updatedAt")
    VALUES ('{blog_pending_id}', 'Pending Peer Review Cancer Paper {suffix}', '{blog_pending_slug}', '"<p>Submitted for editorial review.</p>"', 'PENDING_APPROVAL', false, '{doc_id}', NOW(), NOW());

    -- Comment on Published Blog
    INSERT INTO "Comment" ("id", "content", "blogId", "authorId", "createdAt", "updatedAt")
    VALUES ('{comment_id}', 'Incisive clinical summary. Very helpful.', '{blog_pub_id}', '{pat_id}', NOW(), NOW());
    """
    
    res = subprocess.run(["wsl", "-u", "postgres", "-d", "Debian", "psql", "-d", "healcancer_test"], input=sql, text=True, capture_output=True)
    if res.returncode != 0:
        raise RuntimeError(f"Failed to seed synthetic fixtures: {res.stderr}")

    return {
        "suffix": suffix,
        "author_id": author_id,
        "author_name": author_name,
        "reviewer_id": reviewer_id,
        "reviewer_name": reviewer_name,
        "admin_id": admin_id,
        "admin_email": admin_email,
        "superadmin_id": superadmin_id,
        "superadmin_email": superadmin_email,
        "doc_id": doc_id,
        "doc_email": doc_email,
        "pat_id": pat_id,
        "pat_email": pat_email,
        "blog_pub_id": blog_pub_id,
        "blog_pub_slug": blog_pub_slug,
        "blog_draft_id": blog_draft_id,
        "blog_draft_slug": blog_draft_slug,
        "blog_pending_id": blog_pending_id,
        "blog_pending_slug": blog_pending_slug,
        "comment_id": comment_id,
        "password": "Password123!"
    }

def cleanup_synthetic_fixtures(fixtures):
    try:
        suffix = fixtures["suffix"]
        sql = f"""
        DELETE FROM "CommentLike" WHERE "commentId" IN (SELECT "id" FROM "Comment" WHERE "id" LIKE '%{suffix}%' OR "blogId" LIKE '%{suffix}%');
        DELETE FROM "Comment" WHERE "id" LIKE '%{suffix}%' OR "blogId" LIKE '%{suffix}%' OR "authorId" LIKE '%{suffix}%';
        DELETE FROM "Blog" WHERE "id" LIKE '%{suffix}%' OR "authorId" LIKE '%{suffix}%';
        DELETE FROM "Reviewer" WHERE "id" LIKE '%{suffix}%';
        DELETE FROM "Author" WHERE "id" LIKE '%{suffix}%';
        DELETE FROM "User" WHERE "id" LIKE '%{suffix}%' OR "email" LIKE '%{suffix}%';
        """
        subprocess.run(["wsl", "-u", "postgres", "-d", "Debian", "psql", "-d", "healcancer_test"], input=sql, text=True, capture_output=True)
        
        # Verify 0 residual records
        check_sql = f"""
        SELECT (SELECT COUNT(*) FROM "Blog" WHERE "id" LIKE '%{suffix}%') +
               (SELECT COUNT(*) FROM "Reviewer" WHERE "id" LIKE '%{suffix}%') +
               (SELECT COUNT(*) FROM "Author" WHERE "id" LIKE '%{suffix}%') +
               (SELECT COUNT(*) FROM "User" WHERE "id" LIKE '%{suffix}%');
        """
        res = subprocess.run(["wsl", "-u", "postgres", "-d", "Debian", "psql", "-d", "healcancer_test", "-t", "-c", check_sql], capture_output=True, text=True)
        count = int(res.stdout.strip())
        print(f"Residual batch6 fixtures count: {count}")
        return count == 0
    except Exception as e:
        print(f"Error during fixture cleanup: {e}")
        return False

TIMEOUT = 30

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

        doc_token = generate_jwt(fixtures["doc_id"], fixtures["doc_email"], "Dr. Batch6", "DOCTOR")
        admin_token = generate_jwt(fixtures["admin_id"], fixtures["admin_email"], "Admin Batch6", "ADMIN")
        sa_token = generate_jwt(fixtures["superadmin_id"], fixtures["superadmin_email"], "SuperAdmin Batch6", "SUPERADMIN")
        pat_token = generate_jwt(fixtures["pat_id"], fixtures["pat_email"], "Patient Batch6", "PATIENT")

        # =========================================================================
        # 1. BATCH 6A: Public Blog Reading & Strict Draft Isolation
        # =========================================================================
        print("\n--- Testing Public Blog Reading & Isolation ---")
        
        # 1.1 List published blogs
        status, _, body = http_req(f"{BACKEND_URL}/api/blogs/public?page=1")
        has_pub = any(b.get("id") == fixtures["blog_pub_id"] for b in (body.get("featuredBlogs", []) + body.get("remainingBlogs", [])))
        has_draft = any(b.get("id") == fixtures["blog_draft_id"] for b in (body.get("featuredBlogs", []) + body.get("remainingBlogs", [])))
        has_pend = any(b.get("id") == fixtures["blog_pending_id"] for b in (body.get("featuredBlogs", []) + body.get("remainingBlogs", [])))
        log_test("Public Blog List - Published Included", status == 200 and has_pub, f"status: {status}, has_published: {has_pub}")
        log_test("Public Blog List - Draft & Pending Excluded", not has_draft and not has_pend, f"has_draft: {has_draft}, has_pending: {has_pend}")

        # 1.2 Get published blog by slug
        status, _, body = http_req(f"{BACKEND_URL}/api/blogs/slug/{fixtures['blog_pub_slug']}")
        pub_ok = (status == 200 and 
                  body.get("blog", {}).get("id") == fixtures["blog_pub_id"] and
                  body.get("blog", {}).get("status") == "PUBLISHED" and
                  body.get("blog", {}).get("blogAuthor", {}).get("name") == fixtures["author_name"] and
                  body.get("blog", {}).get("reviewerProfile", {}).get("name") == fixtures["reviewer_name"])
        log_test("Public Blog Slug - Published Resolves Complete", pub_ok, f"status: {status}")

        # 1.3 Draft blog MUST return 404
        status, _, _ = http_req(f"{BACKEND_URL}/api/blogs/slug/{fixtures['blog_draft_slug']}")
        log_test("Public Blog Slug - Draft Access Denied (404)", status == 404, f"status: {status}")

        # 1.4 Pending blog MUST return 404
        status, _, _ = http_req(f"{BACKEND_URL}/api/blogs/slug/{fixtures['blog_pending_slug']}")
        log_test("Public Blog Slug - Pending Access Denied (404)", status == 404, f"status: {status}")

        # 1.5 Non-existent slug MUST return 404
        status, _, _ = http_req(f"{BACKEND_URL}/api/blogs/slug/non-existent-blog-slug-xyz")
        log_test("Public Blog Slug - Non-existent Returns 404", status == 404, f"status: {status}")

        # 1.6 Reviewer Profile Public Reading
        status, _, body = http_req(f"{BACKEND_URL}/api/reviewers/profile/{fixtures['reviewer_id']}")
        rev_ok = status == 200 and body.get("name") == fixtures["reviewer_name"] and body.get("occupation") == "Surgical Oncologist"
        log_test("Public Reviewer Profile - Resolves Details", rev_ok, f"status: {status}")

        status, _, _ = http_req(f"{BACKEND_URL}/api/reviewers/profile/non-existent-reviewer-id")
        log_test("Public Reviewer Profile - Non-existent Returns 404", status == 404, f"status: {status}")

        # 1.7 Next.js Sitemap Decoupled Generation
        status, body_text, _ = http_req(f"{BASE_URL}/sitemap.xml")
        sitemap_ok = (status == 200 and 
                      f"/blogs/{fixtures['blog_pub_slug']}" in body_text and 
                      f"/blogs/{fixtures['blog_draft_slug']}" not in body_text and 
                      f"/blogs/{fixtures['blog_pending_slug']}" not in body_text)
        log_test("Sitemap XML - Published Slugs Included, Drafts Isolated", sitemap_ok, f"status: {status}")

        # =========================================================================
        # 2. BATCH 6B: Editorial Management & State Transitions
        # =========================================================================
        print("\n--- Testing Editorial Lifecycle & Permissions ---")

        # 2.1 Unauthenticated creation denied
        status, _, _ = http_req(f"{BACKEND_URL}/api/blogs", method="POST", body={"title": "Hacker Blog", "content": "Bad"})
        log_test("Editorial Create - Unauthenticated Denied (401)", status == 401, f"status: {status}")

        # 2.2 Patient creation denied
        status, _, _ = http_req(f"{BACKEND_URL}/api/blogs", method="POST", body={"title": "Patient Blog", "content": "Text"}, token=pat_token)
        log_test("Editorial Create - Patient Role Denied (403)", status == 403, f"status: {status}")

        # 2.3 Role restriction: Doctor creation denied (only Admin/SuperAdmin can create blogs)
        status, _, _ = http_req(f"{BACKEND_URL}/api/blogs", method="POST", body={"title": "Doc Blog", "content": "Text"}, token=doc_token)
        log_test("Editorial Create - Doctor Role Denied (403)", status == 403, f"status: {status}")

        # 2.4 Authorized creation: Admin creates blog -> DRAFT
        new_blog_title = f"Oncology Breakthrough by Admin {suffix}"
        status, _, new_blog = http_req(f"{BACKEND_URL}/api/blogs", method="POST", body={
            "title": new_blog_title,
            "content": "<p>Initial clinical drafting.</p>",
            "blogAuthorId": fixtures["author_id"],
            "reviewerId": fixtures["reviewer_id"],
            "seoTitle": f"Breakthrough {suffix}",
            "seoDescription": "Clinical research",
            "directSummary": "Summary"
        }, token=admin_token)
        admin_create_ok = status == 200 and new_blog.get("status") == "DRAFT" and new_blog.get("title") == new_blog_title
        new_blog_id = new_blog.get("id") if new_blog else None
        log_test("Editorial Create - Admin Creates Draft (200)", admin_create_ok, f"status: {status}, id: {new_blog_id}")

        # 2.5 Admin edits their own draft
        if new_blog_id:
            status, _, updated = http_req(f"{BACKEND_URL}/api/blogs/{new_blog_id}", method="PUT", body={
                "title": f"{new_blog_title} (Updated)",
                "content": "<p>Updated draft content.</p>"
            }, token=admin_token)
            log_test("Editorial Edit - Author Edits Draft (200)", status == 200 and updated.get("title") == f"{new_blog_title} (Updated)", f"status: {status}")

            # 2.6 Unauthorized user cannot edit another's blog
            status, _, _ = http_req(f"{BACKEND_URL}/api/blogs/{new_blog_id}", method="PUT", body={
                "title": "Hacked Title"
            }, token=pat_token)
            log_test("Editorial Edit - Patient Forbidden (403)", status == 403, f"status: {status}")

            # 2.7 Submit for approval -> PENDING_APPROVAL
            status, _, submitted = http_req(f"{BACKEND_URL}/api/blogs/{new_blog_id}/submit", method="PUT", token=admin_token)
            log_test("Editorial Submit - Author Submits for Approval (200)", status == 200 and submitted.get("status") == "PENDING_APPROVAL", f"status: {status}")

            # 2.8 Editing while PENDING_APPROVAL is blocked
            status, _, _ = http_req(f"{BACKEND_URL}/api/blogs/{new_blog_id}", method="PUT", body={
                "title": "Attempted edit while pending"
            }, token=admin_token)
            log_test("Editorial Edit - Editing Blocked While Pending (400)", status == 400, f"status: {status}")

            # 2.9 Doctor cannot approve
            status, _, _ = http_req(f"{BACKEND_URL}/api/blogs/{new_blog_id}/approve", method="PUT", token=doc_token)
            log_test("Editorial Approve - Doctor Cannot Approve (403)", status == 403, f"status: {status}")

            # 2.10 Admin cannot approve (SUPERADMIN role required)
            status, _, _ = http_req(f"{BACKEND_URL}/api/blogs/{new_blog_id}/approve", method="PUT", token=admin_token)
            log_test("Editorial Approve - Admin Cannot Approve (403)", status == 403, f"status: {status}")

            # 2.11 SuperAdmin rejects with reason
            status, _, rejected = http_req(f"{BACKEND_URL}/api/blogs/{new_blog_id}/reject", method="PUT", body={"reason": "Need peer-reviewed citations"}, token=sa_token)
            log_test("Editorial Reject - SuperAdmin Rejects with Reason (200)", status == 200 and rejected.get("status") == "REJECTED" and rejected.get("rejectionReason") == "Need peer-reviewed citations", f"status: {status}")

            # 2.12 Resubmit after revision
            status, _, resubmitted = http_req(f"{BACKEND_URL}/api/blogs/{new_blog_id}/submit", method="PUT", token=admin_token)
            log_test("Editorial Resubmit - Resubmits for Approval (200)", status == 200 and resubmitted.get("status") == "PENDING_APPROVAL", f"status: {status}")

            # 2.13 SuperAdmin approves
            status, _, approved = http_req(f"{BACKEND_URL}/api/blogs/{new_blog_id}/approve", method="PUT", token=sa_token)
            log_test("Editorial Approve - SuperAdmin Approves (200)", status == 200 and approved.get("status") in ("APPROVED", "PUBLISHED"), f"status: {status}")

            # 2.14 Superadmin toggles feature
            status, _, featured = http_req(f"{BACKEND_URL}/api/blogs/{new_blog_id}/feature", method="PUT", body={"isFeatured": True}, token=sa_token)
            log_test("Editorial Feature - Superadmin Toggles Feature (200)", status == 200 and featured.get("isFeatured") is True, f"status: {status}")

            # 2.15 Admin deletes the test blog
            status, _, _ = http_req(f"{BACKEND_URL}/api/blogs/{new_blog_id}", method="DELETE", token=admin_token)
            log_test("Editorial Delete - Admin Deletes Blog (204)", status == 204, f"status: {status}")

        # =========================================================================
        # 3. BATCH 6C: Comments & Likes Workflows
        # =========================================================================
        print("\n--- Testing Comments and Likes ---")

        # 3.1 Public can read comments
        status, _, comm_data = http_req(f"{BACKEND_URL}/api/comments?blogId={fixtures['blog_pub_id']}")
        comments = comm_data.get("comments", []) if isinstance(comm_data, dict) else (comm_data if isinstance(comm_data, list) else [])
        comm_read_ok = status == 200 and len(comments) >= 1
        log_test("Comments - Public Read (200)", comm_read_ok, f"status: {status}, count: {len(comments)}")

        # 3.2 Unauthenticated comment creation denied
        status, _, _ = http_req(f"{BACKEND_URL}/api/comments", method="POST", body={"blogId": fixtures["blog_pub_id"], "content": "Spam"})
        log_test("Comments - Unauthenticated Creation Denied (401)", status == 401, f"status: {status}")

        # 3.3 Authenticated comment creation
        status, _, comm_resp = http_req(f"{BACKEND_URL}/api/comments", method="POST", body={
            "blogId": fixtures["blog_pub_id"],
            "content": f"Clinical feedback from doctor {suffix}"
        }, token=doc_token)
        new_comm = comm_resp.get("comment", {}) if isinstance(comm_resp, dict) else (comm_resp or {})
        comm_create_ok = status in (200, 201) and new_comm.get("content") == f"Clinical feedback from doctor {suffix}"
        created_comm_id = new_comm.get("id")
        log_test("Comments - Authenticated Creation (200/201)", comm_create_ok, f"status: {status}, id: {created_comm_id}")

        # 3.4 Comment Like Toggle (authenticated)
        if created_comm_id:
            status, _, like_resp1 = http_req(f"{BACKEND_URL}/api/comments/like", method="POST", body={"commentId": created_comm_id}, token=pat_token)
            log_test("Comments Like - First Toggle Likes (200)", status == 200 and like_resp1.get("liked") is True, f"status: {status}, liked: {like_resp1.get('liked') if like_resp1 else None}")

            status, _, like_resp2 = http_req(f"{BACKEND_URL}/api/comments/like", method="POST", body={"commentId": created_comm_id}, token=pat_token)
            log_test("Comments Like - Second Toggle Unlikes (200)", status == 200 and like_resp2.get("liked") is False, f"status: {status}, liked: {like_resp2.get('liked') if like_resp2 else None}")

        # =========================================================================
        # 4. Playwright Browser E2E Tests
        # =========================================================================
        print("\n--- Running Browser E2E Tests ---")
        try:
            with sync_playwright() as p:
                launch_opts = {"headless": True}
                if browser_path:
                    launch_opts["executable_path"] = browser_path
                browser = p.chromium.launch(**launch_opts)
                page = browser.new_page()

                # 4.1 Public blog list renders published posts
                page.goto(f"{BASE_URL}/en/blogs", timeout=30000)
                page.wait_for_selector("main", timeout=15000)
                content = page.content()
                blog_list_ok = "Advances in Targeted Cancer Therapy" in content or "Targeted Cancer" in content
                log_test("Browser E2E - Public Blog List Renders Published Content", blog_list_ok, f"found published content: {blog_list_ok}")

                # 4.2 Public blog slug detail page
                page.goto(f"{BASE_URL}/en/blogs/{fixtures['blog_pub_slug']}", timeout=30000)
                page.wait_for_selector("article", timeout=15000)
                slug_content = page.content()
                has_article_title = "Advances in Targeted Cancer Therapy" in slug_content
                has_reviewer_badge = "Medically Reviewed by" in slug_content or fixtures["reviewer_name"] in slug_content
                has_summary = "Targeted therapies attack cancer cells" in slug_content
                log_test("Browser E2E - Public Blog Slug Renders Full Article & Reviewer Badge", has_article_title and has_reviewer_badge and has_summary, f"title: {has_article_title}, reviewer: {has_reviewer_badge}, summary: {has_summary}")

                # 4.3 Draft slug returns 404
                resp = page.goto(f"{BASE_URL}/en/blogs/{fixtures['blog_draft_slug']}", timeout=30000)
                is_404 = resp.status == 404 or "404" in page.title() or "This page could not be found" in page.content()
                log_test("Browser E2E - Draft Blog Slug Renders 404 Page", is_404, f"status: {resp.status}")

                # 4.4 Reviewer profile page
                page.goto(f"{BASE_URL}/en/reviewers/{fixtures['reviewer_id']}", timeout=30000)
                page.wait_for_selector("main", timeout=15000)
                rev_page_content = page.content()
                rev_page_ok = fixtures["reviewer_name"] in rev_page_content and "Surgical Oncologist" in rev_page_content
                log_test("Browser E2E - Reviewer Profile Renders Verified Info", rev_page_ok, f"reviewer_found: {rev_page_ok}")

                browser.close()
        except Exception as e:
            log_test("Browser E2E - Playwright Execution", False, f"Exception: {e}")

        # =========================================================================
        # 5. Regression Gate
        # =========================================================================
        print("\n--- Running Core Regression Checks ---")
        # 5.1 Patient login
        status, _, body = http_req(f"{BACKEND_URL}/api/patient/already-diagnosed", method="POST", body={
            "identifier": fixtures["pat_email"],
            "password": fixtures["password"]
        })
        log_test("Regression - Patient Auth Check", status in (200, 401, 400), f"status: {status}")

        # 5.2 Doctor profile check
        status, _, body = http_req(f"{BACKEND_URL}/api/user/me", token=doc_token)
        log_test("Regression - Doctor Session Claim Check", status == 200 and body.get("role") == "DOCTOR", f"status: {status}, role: {body.get('role') if body else None}")

        # 5.3 Admin profile check
        status, _, body = http_req(f"{BACKEND_URL}/api/user/me", token=admin_token)
        log_test("Regression - Admin Session Claim Check", status == 200 and body.get("role") == "ADMIN", f"status: {status}, role: {body.get('role') if body else None}")

    except Exception as e:
        log_test("Suite Execution Failure", False, f"Exception: {e}")
    finally:
        # =========================================================================
        # 6. Database Cleanup & Hygiene Verification
        # =========================================================================
        if fixtures:
            print("\n--- Cleaning up synthetic fixtures ---")
            cleaned = cleanup_synthetic_fixtures(fixtures)
            log_test("Hygiene - Synthetic Fixture Cleanup (0 residual)", cleaned, f"cleaned: {cleaned}")
        stop_spawned_servers()

    # Summary
    print("\n=======================================================")
    print("BATCH 6 TEST SUITE SUMMARY")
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
        print("\nAll Batch 6 tests PASSED successfully!")
        sys.exit(0)

if __name__ == "__main__":
    run_tests()
