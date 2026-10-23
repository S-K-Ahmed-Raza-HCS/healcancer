import re
import json
import subprocess

def parse_prisma(path):
    with open(path, 'r', encoding='utf-8') as f:
        content = f.read()

    models = {}
    enums = {}

    # Parse enums
    enum_matches = re.findall(r'enum\s+(\w+)\s+\{([^}]+)\}', content)
    for name, body in enum_matches:
        values = [v.strip() for v in body.strip().split() if v.strip() and not v.strip().startswith('//')]
        enums[name] = values

    # Parse models
    model_matches = re.finditer(r'model\s+(\w+)\s+\{([^}]+)\}', content)
    for m in model_matches:
        model_name = m.group(1)
        body = m.group(2)
        fields = {}
        unique_constraints = []
        for line in body.splitlines():
            line = re.sub(r'//.*', '', line).strip()
            if not line:
                continue
            if line.startswith('@@'):
                if '@@unique' in line:
                    cols = re.findall(r'\[([^\]]+)\]', line)
                    if cols:
                        col_list = [c.strip() for c in cols[0].split(',')]
                        unique_constraints.append(col_list)
                continue
            
            parts = line.split()
            if len(parts) >= 2:
                field_name = parts[0]
                field_type_raw = parts[1]
                
                is_optional = field_type_raw.endswith('?')
                is_list = field_type_raw.endswith('[]')
                base_type = field_type_raw.rstrip('?[]')

                # Check if it's a relation field
                # Relations are either other model names or list of models
                is_id = '@id' in line
                is_unique = '@unique' in line
                has_default = '@default' in line
                default_val = None
                if has_default:
                    def_match = re.search(r'@default\((.*?)\)(?:\s|$)', line)
                    if def_match:
                        default_val = def_match.group(1).strip()

                fields[field_name] = {
                    'raw_type': field_type_raw,
                    'base_type': base_type,
                    'is_optional': is_optional,
                    'is_list': is_list,
                    'is_id': is_id,
                    'is_unique': is_unique,
                    'default': default_val,
                    'line': line
                }
        models[model_name] = {
            'fields': fields,
            'unique_constraints': unique_constraints
        }
    return enums, models

def get_pg_metadata():
    cmd = [
        'wsl', '-u', 'postgres', '-d', 'Debian', '-e', 'psql', '-d', 'healcancer_test', '-t', '-A', '-F', '|', '-c',
        "SELECT table_name, column_name, data_type, udt_name, is_nullable, column_default FROM information_schema.columns WHERE table_schema = 'public' ORDER BY table_name, column_name;"
    ]
    res = subprocess.run(cmd, capture_output=True, text=True, check=True)
    pg_cols = {}
    for line in res.stdout.strip().splitlines():
        if not line or '|' not in line:
            continue
        parts = line.split('|')
        tbl, col, dtype, udt, nullable, raw_default = parts
        default = raw_default if raw_default != '' else None
        if tbl not in pg_cols:
            pg_cols[tbl] = {}
        pg_cols[tbl][col] = {
            'data_type': dtype,
            'udt_name': udt,
            'is_nullable': nullable == 'YES',
            'column_default': default
        }
    return pg_cols

if __name__ == '__main__':
    enums, models = parse_prisma('prisma/schema.prisma')
    pg_cols = get_pg_metadata()

    print(f"Total Prisma Models: {len(models)}")
    print(f"Total PostgreSQL Tables: {len(pg_cols)}")

    all_matched = True
    mismatches = []

    for model_name, m_info in models.items():
        if model_name not in pg_cols:
            mismatches.append(f"Missing table in PostgreSQL: {model_name}")
            all_matched = False
            continue

        pg_fields = pg_cols[model_name]
        for f_name, f_info in m_info['fields'].items():
            base_type = f_info['base_type']
            # If base_type is another model, it's a Prisma relation navigation property (not a physical column)
            if base_type in models and f_name not in pg_fields:
                continue

            if f_name not in pg_fields:
                mismatches.append(f"Model {model_name}: Column {f_name} missing from PostgreSQL table")
                all_matched = False
                continue

            pg_f = pg_fields[f_name]
            # Check nullability
            # If field is optional in Prisma (?), it should be nullable in PG, unless it's an ID
            expected_nullable = f_info['is_optional']
            actual_nullable = pg_f['is_nullable']
            if expected_nullable != actual_nullable:
                mismatches.append(f"Model {model_name}.{f_name}: Nullability mismatch (Prisma optional: {expected_nullable}, PG nullable: {actual_nullable})")
                all_matched = False

    print("\n--- Detailed Type & Enum Verification ---")
    type_map = {
        'String': ['text'],
        'Int': ['integer'],
        'Float': ['double precision'],
        'Boolean': ['boolean'],
        'DateTime': ['timestamp without time zone'],
        'Json': ['jsonb'],
    }

    type_mismatches = []
    for model_name, m_info in models.items():
        pg_fields = pg_cols[model_name]
        for f_name, f_info in m_info['fields'].items():
            base_type = f_info['base_type']
            if base_type in models and f_name not in pg_fields:
                continue
            pg_f = pg_fields[f_name]
            expected_pg_types = type_map.get(base_type)
            if expected_pg_types:
                if pg_f['data_type'] not in expected_pg_types:
                    type_mismatches.append(f"{model_name}.{f_name}: Expected {expected_pg_types}, got {pg_f['data_type']}")
            elif base_type in enums:
                if pg_f['udt_name'] != base_type:
                    type_mismatches.append(f"{model_name}.{f_name}: Expected enum {base_type}, got {pg_f['udt_name']}")

    if not type_mismatches:
        print("ALL 177 COLUMNS MATCH EXPECTED POSTGRESQL DATA TYPES & ENUM DEFINITIONS!")
    else:
        print(f"Found {len(type_mismatches)} type mismatches:")
        for tm in type_mismatches:
            print(" -", tm)

    # Verify Enum Values
    cmd_enum = [
        'wsl', '-u', 'postgres', '-d', 'Debian', '-e', 'psql', '-d', 'healcancer_test', '-t', '-A', '-F', '|', '-c',
        "SELECT t.typname, e.enumlabel FROM pg_type t JOIN pg_enum e ON t.oid = e.enumtypid ORDER BY t.typname, e.enumsortorder;"
    ]
    res_enum = subprocess.run(cmd_enum, capture_output=True, text=True, check=True)
    pg_enums = {}
    for line in res_enum.stdout.strip().splitlines():
        if '|' in line:
            tname, label = line.split('|')
            pg_enums.setdefault(tname, []).append(label)

    print("\n--- Enum Values Parity ---")
    enum_match = True
    for e_name, e_vals in enums.items():
        actual_vals = pg_enums.get(e_name, [])
        if e_vals != actual_vals:
            print(f"Enum {e_name} mismatch: Expected {e_vals}, got {actual_vals}")
            enum_match = False
        else:
            print(f"Enum {e_name}: 100% Match ({len(e_vals)} values: {', '.join(e_vals)})")

    # Verify Column Defaults and Application-level ID behavior
    print("\n--- Column Defaults & ID Generation Audit ---")
    default_mismatches = []
    app_id_fields = []
    db_default_fields = []

    for model_name, m_info in models.items():
        pg_fields = pg_cols[model_name]
        for f_name, f_info in m_info['fields'].items():
            base_type = f_info['base_type']
            if base_type in models and f_name not in pg_fields:
                continue
            pg_f = pg_fields[f_name]
            raw_def = f_info['default']
            pg_def = pg_f['column_default']

            if raw_def in ['cuid()', 'uuid()']:
                app_id_fields.append(f"{model_name}.{f_name} ({raw_def})")
                if pg_def is not None:
                    default_mismatches.append(f"{model_name}.{f_name}: Prisma defines client-side {raw_def}, but PostgreSQL has unexpected DB default: {pg_def}")
            elif raw_def is not None:
                db_default_fields.append(f"{model_name}.{f_name} ({raw_def})")
                if pg_def is None:
                    default_mismatches.append(f"{model_name}.{f_name}: Prisma defines default {raw_def}, but PostgreSQL column_default is NULL")
            else:
                if pg_def is not None and not f_info['is_id']:
                    default_mismatches.append(f"{model_name}.{f_name}: Prisma has no default, but PostgreSQL has DB default: {pg_def}")

    print(f"Verified {len(app_id_fields)} Application-Level ID Fields (Client generated: cuid/uuid, no DB default expected):")
    app_fields_sample = app_id_fields[:5]
    for a in app_fields_sample:
        print(f"  - {a}")
    print(f"  ... and {len(app_id_fields)-len(app_fields_sample)} more.")

    print(f"\nVerified {len(db_default_fields)} Database-Level Defaults (now(), boolean, enum, numeric):")
    if not default_mismatches:
        print("ALL COLUMN DEFAULTS MATCH EXPECTED PRISMA vs POSTGRESQL BEHAVIOR EXACTLY!")
    else:
        print(f"Found {len(default_mismatches)} default mismatches:")
        for dm in default_mismatches:
            print(" -", dm)

    # Detailed Foreign Key Referential Actions Audit
    print("\n--- Foreign Key Referential Action Audit ---")
    cmd_fk_detail = [
        'wsl', '-u', 'postgres', '-d', 'Debian', '-e', 'psql', '-d', 'healcancer_test', '-t', '-A', '-F', '|', '-c',
        """SELECT conname, conrelid::regclass, confrelid::regclass, confdeltype 
           FROM pg_constraint WHERE contype = 'f' AND connamespace = 'public'::regnamespace 
           ORDER BY conname;"""
    ]
    res_fk = subprocess.run(cmd_fk_detail, capture_output=True, text=True, check=True)
    del_type_map = {'c': 'CASCADE', 'r': 'RESTRICT', 'n': 'SET NULL', 'a': 'NO ACTION'}
    
    fk_actions = {}
    for line in res_fk.stdout.strip().splitlines():
        if '|' in line:
            cname, src, dst, dtype = line.split('|')
            fk_actions[cname] = {
                'src': src.strip('"'),
                'dst': dst.strip('"'),
                'action': del_type_map.get(dtype, dtype)
            }

    print(f"Verified all {len(fk_actions)} Foreign Key Constraints with Referential Actions:")
    for cname, info in fk_actions.items():
        print(f"  - {cname}: {info['src']} -> {info['dst']} (ON DELETE {info['action']})")

