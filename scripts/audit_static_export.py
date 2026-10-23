import os
import re
import json

app_dir = os.path.join("src", "app")

server_components_issues = []

for root, dirs, files in os.walk(app_dir):
    # skip api directory
    if os.path.commonpath([root, os.path.join(app_dir, "api")]) == os.path.join(app_dir, "api"):
        continue
    for f in files:
        if f.endswith(".tsx") or f.endswith(".ts") or f.endswith(".jsx") or f.endswith(".js"):
            full_path = os.path.join(root, f)
            with open(full_path, "r", encoding="utf-8", errors="ignore") as fp:
                content = fp.read()
            
            is_client = "'use client'" in content or '"use client"' in content
            uses_cookies = "cookies()" in content or "from 'next/headers'" in content or 'from "next/headers"' in content
            uses_headers = "headers()" in content
            uses_server_actions = "from '@/actions" in content or 'from "@/actions' in content or "from '../actions" in content
            has_generate_static_params = "generateStaticParams" in content
            is_dynamic_route = "[" in root and "]" in root
            
            issues = []
            if not is_client:
                if uses_cookies:
                    issues.append("Server component calls cookies()")
                if uses_headers:
                    issues.append("Server component calls headers()")
            if uses_server_actions:
                issues.append("Component imports Server Action from src/actions/")
            if is_dynamic_route and not is_client and not has_generate_static_params and f in ("page.tsx", "page.jsx"):
                issues.append(f"Dynamic page {f} lacks generateStaticParams()")
            
            if issues:
                server_components_issues.append({
                    "file": full_path.replace("\\", "/"),
                    "is_client": is_client,
                    "issues": issues
                })

print(f"Total components/pages with static export conflicts: {len(server_components_issues)}")
with open("static_export_conflicts.json", "w", encoding="utf-8") as out:
    json.dump(server_components_issues, out, indent=2)
