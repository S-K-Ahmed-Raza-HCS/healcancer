# Antigravity Workspace Rules: Heal-Cancer Platform

## STRICT GOVERNANCE: MIGRATION PLAN ADHERENCE

All Antigravity agents, autonomous coding agents, and subagents operating in this repository **must strictly adhere to [MIGRATION_PLAN.md](file:///d:/Codes/GO/Heal-cancer/MIGRATION_PLAN.md) (Version 1.2.0)**. 

Deviations, improvised architecture changes, skipping phases, or introducing alternative unapproved technologies are **STRICTLY PROHIBITED**.

---

### 1. Current Phase Authorization: PHASE 0 ONLY
The platform migration is under **Conditional Approval — Phase 0 Only**:
- **Permitted Actions:**
  - Auditing repository code, routes, components, and dependencies.
  - Validating the 55-route manifest and 6 Server Action files.
  - Testing Next.js static export compatibility (`output: 'export'`) and auditing `next-intl` localization.
  - Auditing and verifying password hashes (Bcrypt for patients, Argon2 for staff).
  - Building isolated proof-of-concept benchmarks (e.g. Go `maroto` PDF generation peak memory).
- **Strictly Prohibited Actions:**
  - DO NOT delete, move, or overwrite existing route handlers in `src/app/api/`.
  - DO NOT execute live database alterations, drop tables, or run destructive migrations on production/Neon database.
  - DO NOT initiate production traffic cutover or DNS alterations.
  - DO NOT advance to Phase 1 or beyond until all Phase 0 feasibility benchmarks pass and are formally documented.

---

### 2. Settled Architecture Non-Negotiables
Under no circumstances may an agent reconsider or deviate from the approved architecture defined in [MIGRATION_PLAN.md](file:///d:/Codes/GO/Heal-cancer/MIGRATION_PLAN.md):
1. **Web Server & Reverse Proxy:** Caddy v2 (handling auto-SSL, static file serving, gzip/zstd compression, and reverse proxying `/api/*` to Go).
2. **Backend Engine:** Pure Go (Golang) compiled binary utilizing `go-chi/chi/v5` and `jackc/pgx/v5` connection pool (max 10 open connections).
3. **Frontend Strategy:** Next.js pre-compiled static export (`output: 'export'`) for all public pages + client-side authenticated React SPA for interactive portals. (If Phase 0 proves static export incompatible, execute documented Fallback Option A or B).
4. **Zero-Node Production Policy:** No Node.js runtime, `npm`, or `pm2` may run in production on the 1 GB VPS.
5. **Database Layer:** Self-hosted PostgreSQL 16 on local 15 GB NVMe disk, tuned for low memory (`shared_buffers = 32MB`, `work_mem = 2MB`, `max_connections = 25`).
6. **Authentication Engine:** Dual-verifier in Go supporting both **Argon2id** (staff, doctors, admins) and **Bcrypt** (patients), standardizing new/updated passwords on Argon2id.
7. **Prescription PDF Generation:** Native Go vector rendering via `maroto/v2` (<15 MB RAM), completely replacing `@sparticuz/chromium`.
8. **Deployment Directory Structure:** Authoritative `/opt/healcancer/` atomic symlink structure (`current -> releases/<tag>`). Caddy document root is strictly `/opt/healcancer/current/public_html`.

---

### 3. Strict Phased Execution Order
Agents must execute work in strict sequential dependency order:
```
Phase 0: Feasibility, Audit & Proof-of-Concept
   ↓
Phase 1: Database Migration Rehearsal & Schema Parity
   ↓
Phase 2: Go Backend Foundation, Security & Hybrid Auth
   ↓
Phase 3: API & Business-Logic Parity (All 55 Routes + 6 Server Actions)
   ↓
Phase 4: Frontend Adaptation, Static Export & SEO
   ↓
Phase 5: Deployment, Observability & 10-Minute Load Benchmarks
   ↓
Phase 6: Production Cutover & Recovery Validation
```
*Never implement API handlers before the database repository and models are compiled and tested.*

---

### 4. Code Quality & Security Invariants
- **Database Safety:** All SQL queries in Go must use parameterized placeholders (`$1, $2`). Dynamic string concatenation is forbidden.
- **Transactions:** Multi-table mutations must be wrapped in `pgx.Tx` with automatic rollback on error.
- **Audit Logging:** Every read or mutation of sensitive clinical data (`Patient`, `PatientHistory`, `ReportAnalysis`, `TreatmentPlan`) must log a structured entry to `/opt/healcancer/shared/logs/audit.log` (mode `0640`, append-only).
- **Backward-Compatible Migrations:** All schema changes must follow the "Expand before Contract" rule (additive changes first) to guarantee seamless emergency rollback.
- **No Inventing Schemas:** Do not invent tables, columns, API routes, or auth roles not documented in the inventory manifest (Section 17 of `MIGRATION_PLAN.md`).

---

### 5. Mandatory Verification Gates
Work cannot be marked complete until all **10 Release Gates** defined in Section 15 of [MIGRATION_PLAN.md](file:///d:/Codes/GO/Heal-cancer/MIGRATION_PLAN.md) are proven with logged test evidence.
