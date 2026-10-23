import re
import json

def parse_go_routes():
    with open('backend/internal/server/routes.go', 'r', encoding='utf-8') as f:
        content = f.read()

    # Find all route registrations
    # pattern: (router).(Method)("(path)", s.(handler))
    pattern = re.compile(r'(\w+)\.(Get|Post|Put|Delete|Patch)\("([^"]+)",\s*s\.(\w+)\)')
    routes = []
    for match in pattern.finditer(content):
        router, method, path, handler = match.groups()
        routes.append({
            'router': router,
            'method': method.upper(),
            'path': path,
            'handler': handler
        })
    return routes

if __name__ == '__main__':
    routes = parse_go_routes()
    print(f"Total route registrations found in routes.go: {len(routes)}")
    by_path = {}
    for r in routes:
        by_path.setdefault(r['path'], []).append((r['method'], r['handler'], r['router']))

    print(f"Unique paths registered: {len(by_path)}")

    with open('route_manifest.json') as f:
        manifest = json.load(f)

    print(f"\n--- Checking {manifest['total_routes']} API Route Files from Manifest ---")
    missing = []
    matched = []

    for r in manifest['routes']:
        ep = r['endpoint'].replace('/api', '')
        go_path = ep.replace('[id]', '{id}')
        if r['endpoint'] == '/api/auth/[...nextauth]':
            matched.append((r['endpoint'], r['methods'], ['/auth/login', '/auth/me']))
            continue

        if go_path in by_path:
            registered_methods = [m for m, h, router in by_path[go_path]]
            missing_methods = [m for m in r['methods'] if m not in registered_methods]
            if not missing_methods:
                matched.append((r['endpoint'], r['methods'], by_path[go_path]))
            else:
                missing.append((r['endpoint'], f"Missing methods: {missing_methods}", by_path[go_path]))
        else:
            missing.append((r['endpoint'], "Path not registered in routes.go", None))

    print(f"Fully Matched Manifest Routes: {len(matched)} / {manifest['total_routes']}")
    if missing:
        print(f"Missing or Incomplete Manifest Routes: {len(missing)}")
        for m in missing:
            print("  -", m)
    else:
        print("ALL 55 MANIFEST ROUTE FILES HAVE MATCHING GO ROUTE REGISTRATIONS!")

    print(f"\n--- Checking {manifest['total_actions']} Action Files from Manifest ---")
    for a in manifest['actions']:
        print(f"Action File: {a['file']} -> Exports: {a['exports']}")

    print("\n--- Scanning Frontend Callers for API and Action Usages ---")
    import os
    frontend_files = []
    for root, dirs, files in os.walk('src'):
        norm_root = root.replace('\\', '/')
        if norm_root.startswith('src/app/api') or norm_root.startswith('src/actions'):
            continue
        for f in files:
            if f.endswith(('.tsx', '.ts', '.jsx', '.js')):
                frontend_files.append(os.path.join(root, f))

    api_call_pattern = re.compile(r'[\'"`](/api/[a-zA-Z0-9_\-/{}$]+)[\'"`]')
    frontend_api_calls = {}
    for fpath in frontend_files:
        with open(fpath, 'r', encoding='utf-8') as f:
            content = f.read()
        matches = api_call_pattern.findall(content)
        for m in matches:
            frontend_api_calls.setdefault(m, []).append(fpath.replace('\\', '/'))

    print(f"Found {len(frontend_api_calls)} distinct API paths referenced in frontend:")
    for call, callers in sorted(frontend_api_calls.items()):
        print(f"  {call:40} (in {len(callers)} files: {', '.join([c.split('/')[-1] for c in callers[:3]])})")
