import os
import re
import json

routes_dir = 'src/app/api'
actions_dir = 'src/actions'

results = []

for root, dirs, files in os.walk(routes_dir):
    for f in files:
        if f == 'route.ts':
            fpath = os.path.join(root, f).replace('\\', '/')
            with open(fpath, 'r', encoding='utf-8') as fh:
                content = fh.read()
            methods = re.findall(r'export\s+async\s+function\s+(GET|POST|PUT|DELETE|PATCH)', content)
            has_auth = 'auth(' in content or 'getServerSession' in content or 'getToken' in content
            clerk = '@clerk' in content
            nextauth = 'next-auth' in content
            prisma_matches = re.findall(r'prisma\.(\w+)', content)
            prisma_tables = sorted(list(set(prisma_matches)))
            gemini = 'GoogleGenerativeAI' in content or 'gemini' in content
            vision = 'vision' in content or 'ImageAnnotatorClient' in content
            cloudinary = 'cloudinary' in content
            pdf = 'puppeteer' in content or 'chromium' in content or 'pdf-generator' in content
            argon = 'argon2' in content
            bcrypt = 'bcrypt' in content
            
            roles = []
            if 'SUPERADMIN' in content:
                roles.append('SUPERADMIN')
            if 'ADMIN' in content and 'SUPERADMIN' not in roles:
                roles.append('ADMIN')
            if 'DOCTOR' in content:
                roles.append('DOCTOR')
            if 'NURSE' in content:
                roles.append('NURSE')
            if 'PATIENT' in content:
                roles.append('PATIENT')

            endpoint = fpath.replace('src/app', '').replace('/route.ts', '')
            results.append({
                'type': 'route',
                'file': fpath,
                'endpoint': endpoint,
                'methods': methods,
                'has_auth': has_auth,
                'clerk': clerk,
                'nextauth': nextauth,
                'roles': roles,
                'prisma_tables': prisma_tables,
                'gemini': gemini,
                'vision': vision,
                'cloudinary': cloudinary,
                'pdf': pdf,
                'argon': argon,
                'bcrypt': bcrypt,
            })

for root, dirs, files in os.walk(actions_dir):
    for f in files:
        if f.endswith('.ts'):
            fpath = os.path.join(root, f).replace('\\', '/')
            with open(fpath, 'r', encoding='utf-8') as fh:
                content = fh.read()
            actions = re.findall(r'export\s+async\s+function\s+(\w+)', content)
            has_auth = 'auth(' in content or 'getServerSession' in content
            prisma_matches = re.findall(r'prisma\.(\w+)', content)
            prisma_tables = sorted(list(set(prisma_matches)))
            pdf = 'puppeteer' in content or 'chromium' in content or 'pdf-generator' in content
            argon = 'argon2' in content
            bcrypt = 'bcrypt' in content
            
            results.append({
                'type': 'action',
                'file': fpath,
                'actions': actions,
                'has_auth': has_auth,
                'prisma_tables': prisma_tables,
                'pdf': pdf,
                'argon': argon,
                'bcrypt': bcrypt,
            })

routes_count = len([r for r in results if r['type'] == 'route'])
actions_count = len([r for r in results if r['type'] == 'action'])
print(f"Total Routes: {routes_count}, Total Actions: {actions_count}")

with open('docs/migration/scanned_inventory.json', 'w', encoding='utf-8') as out:
    json.dump(results, out, indent=2)
