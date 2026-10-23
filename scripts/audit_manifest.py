import os
import re
import json

api_dir = os.path.join("src", "app", "api")
actions_dir = os.path.join("src", "actions")

routes = []
for root, dirs, files in os.walk(api_dir):
    for f in files:
        if f in ("route.ts", "route.js"):
            full_path = os.path.join(root, f)
            rel_path = os.path.relpath(full_path, api_dir)
            endpoint = "/api/" + os.path.dirname(rel_path).replace("\\", "/")
            if endpoint.endswith("/."):
                endpoint = endpoint[:-2]
            
            with open(full_path, "r", encoding="utf-8", errors="ignore") as fp:
                content = fp.read()
            
            methods = re.findall(r"export\s+(?:async\s+)?function\s+(GET|POST|PUT|DELETE|PATCH)", content)
            const_methods = re.findall(r"export\s+const\s+\{\s*([A-Za-z0-9_,\s]+)\s*\}", content)
            for cm in const_methods:
                for m in re.split(r"[\s,]+", cm):
                    if m in ("GET", "POST", "PUT", "DELETE", "PATCH"):
                        methods.append(m)
            
            # Auth detection
            has_auth = any(term in content for term in ["auth()", "clerkMiddleware", "session", "getToken", "getCurrentUser"])
            roles_found = set(re.findall(r"['\"](DOCTOR|PATIENT|ADMIN|SUPERADMIN|NURSE|LAB_OWNER|USER)['\"]", content))
            
            # Database and services
            has_prisma = "prisma." in content
            has_gemini = any(term in content for term in ["GoogleGenerativeAI", "@google/genai", "gemini"])
            has_ocr = any(term in content for term in ["extractTextFromImage", "@google-cloud/vision"])
            has_cloudinary = "cloudinary" in content
            has_pdf = any(term in content for term in ["generatePrescriptionPDFBuffer", "pdf-generator", "puppeteer", "chromium"])
            has_resend = "resend" in content
            
            routes.append({
                "endpoint": endpoint,
                "file": full_path.replace("\\", "/"),
                "methods": sorted(list(set(methods))),
                "has_auth": has_auth,
                "roles": sorted(list(roles_found)),
                "has_prisma": has_prisma,
                "external_integrations": [k for k, v in [
                    ("Gemini AI", has_gemini),
                    ("Google Cloud Vision OCR", has_ocr),
                    ("Cloudinary", has_cloudinary),
                    ("Chromium PDF", has_pdf),
                    ("Resend Email", has_resend)
                ] if v]
            })

routes.sort(key=lambda x: x["endpoint"])

actions = []
for root, dirs, files in os.walk(actions_dir):
    for f in files:
        if f.endswith(".ts") or f.endswith(".js"):
            full_path = os.path.join(root, f)
            with open(full_path, "r", encoding="utf-8", errors="ignore") as fp:
                content = fp.read()
            
            exports = re.findall(r"export\s+(?:async\s+)?function\s+([a-zA-Z0-9_]+)", content)
            has_auth = any(term in content for term in ["auth()", "session"])
            has_prisma = "prisma." in content
            has_bcrypt = "bcrypt" in content
            has_argon = "argon2" in content
            has_pdf = any(term in content for term in ["generatePrescriptionPDFBuffer", "pdf-generator", "puppeteer", "chromium"])
            
            actions.append({
                "file": full_path.replace("\\", "/"),
                "exports": exports,
                "has_auth": has_auth,
                "has_prisma": has_prisma,
                "crypto": [k for k, v in [("bcrypt", has_bcrypt), ("argon2", has_argon)] if v],
                "integrations": [k for k, v in [("Chromium PDF", has_pdf)] if v]
            })

actions.sort(key=lambda x: x["file"])

manifest = {
    "total_routes": len(routes),
    "total_actions": len(actions),
    "routes": routes,
    "actions": actions
}

with open("route_manifest.json", "w", encoding="utf-8") as out:
    json.dump(manifest, out, indent=2)

print(f"Manifest generated successfully: {len(routes)} routes, {len(actions)} Server Action files.")
