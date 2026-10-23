# Master Implementation Plan: Heal-Cancer Platform Migration
**Target Architecture:** Go Backend + Local Low-Memory PostgreSQL + Static/SPA Next.js + Caddy Reverse Proxy  
**Target Infrastructure:** DigitalOcean Droplet (1 vCPU, 1 GB Physical RAM, 15 GB NVMe SSD, Debian 12 / Ubuntu 22.04 LTS)  
**Document Version:** 1.2.0  
**Status:** Conditional Approval — Phase 0 Only  
**Author / Engineering Review:** Antigravity AI Engineering Architecture  

---

> [!IMPORTANT]
> **Conditional Approval Notice (Phase 0 Scope Restriction):**
> Autonomous coding agents are authorized **strictly and exclusively** to execute **Phase 0** tasks (repository inspection, route manifest validation, static export feasibility tests, password-hash audit, and isolated proof-of-concept benchmarks).
> Under no circumstances shall an implementing agent initiate destructive file deletions, schema alterations on the production database, or traffic cutovers until all Phase 0 feasibility gates are formally reviewed and passed.

---

## 01. Project Overview and Objectives

### Current Problem and Its Impact
The `heal-cancer` platform is currently built as a monolithic fullstack Next.js application (`Next.js 16.0.10`, `React 19`, `Prisma 5.22.0`, `@sparticuz/chromium`, and a hybrid `NextAuth`/`Clerk` authentication layer).

Deploying this application on a 1 GB RAM / 15 GB NVMe VPS causes severe operational instability:
1. **Node.js Runtime Memory Overhead:** The Node.js V8 runtime with React 19 SSR and the Prisma query engine binary idles between 180 MB and 250 MB, rapidly climbing above 500 MB under moderate request concurrency.
2. **Fatal Compilation Spikes:** Running `next build` on the server demands 1.2 GB to 2.0 GB of memory, triggering the Linux Out-Of-Memory (OOM) killer (`Exit Code 137`).
3. **Chromium Subprocess Spikes:** Generating PDF prescriptions using `@sparticuz/chromium` in `src/lib/pdf-generator.ts` launches headless Chromium processes requiring 350–500 MB per instance, immediately crashing any concurrent processes on a 1 GB machine.
4. **Third-Party Latency & Lock-in:** Relying on Neon Serverless PostgreSQL introduces cold-start latency and external network failure domains. Relying on Vercel introduces crawler-blocking challenges and loss of raw HTTP header control.

### Desired End State
The platform will run as a decoupled, zero-Node-runtime system hosted on a single 1 GB RAM / 15 GB NVMe DigitalOcean Droplet:
- **Web Server & Reverse Proxy:** Caddy v2 (automatic Let's Encrypt SSL, HTTP/3, gzip/Zstandard compression on-the-fly, precompressed Brotli sidecars, ~15–20 MB RSS).
- **Frontend Layer:** Next.js pre-compiled static export (`output: 'export'`) for all public pages + client-side authenticated React SPA for interactive portals, served directly by Caddy from the filesystem.
- **Backend API Layer:** Single compiled Go binary utilizing the Chi router and native PostgreSQL driver (`pgx`), running as an isolated systemd service with calibrated cgroup memory limits.
- **Database Layer:** Self-hosted PostgreSQL 16 on local NVMe disk, tuned for low-memory constraints with strict connection limits and conservative buffer pools.
- **PDF Generation:** Pure Go native vector PDF rendering via `maroto` (<15 MB peak RSS, ~50ms execution).
- **Multi-Tenant VPS Readiness:** The server architecture establishes isolation and measurable capacity rules to safely evaluate hosting 1–2 additional lightweight applications in the future.

### Fallback Architecture (If Static Export is Blocked in Phase 0)
If the Phase 0 feasibility audit determines that Next.js static export cannot cleanly support internationalized routing (`next-intl`), dynamic blog routes, or protected portal workflows, the platform will immediately adopt one of the following documented fallback architectures:
- **Fallback Option A (Headless React SPA + Go Dynamic SSR for Blogs):**
  - Public marketing pages and interactive dashboards are built as a pure client-side SPA (Single Page Application).
  - The Go backend intercepts public `/blogs/[slug]` requests to serve a lightweight Go HTML template with pre-rendered semantic HTML, OpenGraph tags, and Schema.org JSON-LD directly to Googlebot and social crawlers (<2ms TTFB, 0 MB Node runtime).
- **Fallback Option B (Next.js Standalone with Hard Cgroup Memory Ceiling):**
  - If server-side React components are deemed strictly irreplaceable, Next.js will run in `output: "standalone"` mode under a strict systemd cgroup cap (`MemoryHigh=160M`, `MemoryMax=180M`, `CPUQuota=60%`).
  - *Trade-off:* Compilation remains strictly off-server (CI/CD). Future multi-application capacity on the 1 GB VPS is reduced to a maximum of 1 additional static site until physical RAM is upgraded.

### Business and Technical Objectives (Calibrated SLAs)
- **Availability Target:** 99.9% uptime (excluding scheduled, off-peak maintenance windows).
- **SEO & Indexing:** 100% pre-rendered semantic HTML for all public medical guides, blogs, doctor bios, and hospital services for first-wave Googlebot indexing.
- **Response Time Target:** Sub-30ms TTFB for cached static assets from regional edge nodes; sub-100ms p95 latency for standard Go API queries.
- **Data Sovereignty:** Database fully owned and hosted on local NVMe disk with automated encrypted off-site backups to S3/Cloudflare R2.
- **Provisional Capacity Target:** System baseline memory below 350 MB, leaving at least 300 MB of unallocated physical RAM reserved for OS buffers and temporary workload spikes before any prospective second application is admitted.

### Scope, Exclusions, Assumptions, and Constraints
- **In Scope:**
  - Detailed audit of all 55 route handlers, 6 Server Action files, middleware, and auth flows.
  - Database schema extraction from `prisma/schema.prisma` to pure PostgreSQL migrations.
  - Creation of a Go backend service (`/backend`) implementing all existing REST endpoints, hybrid password authentication, and business logic.
  - Replacement of Chromium PDF generation with native Go PDF generation.
  - Adaptation of Next.js for client-side API communication and static export (`output: 'export'`) with fallback options.
  - DigitalOcean Droplet hardening, PostgreSQL memory tuning, systemd cgroup limits, and unified Caddyfile configuration.
- **Exclusions:**
  - Redesigning the frontend UI, styling, or animations (Tailwind, Radix, Framer Motion, and GSAP layouts remain intact).
  - Migrating historical media off Cloudinary (Cloudinary remains the remote media store).
- **Unverified Assumptions (Subject to Phase 0 Feasibility Gate):**
  - *Assumption 1:* Next.js `next-intl` locale routing can be statically exported without requiring runtime Next.js middleware.
  - *Assumption 2:* All dynamic patient/doctor/admin portal operations can execute cleanly as client-side fetches against the Go API.
- **Constraints:**
  - Maximum physical RAM: 1,024 MB.
  - Maximum disk space: 15 GB NVMe SSD.
  - Zero build operations executed directly on the production VPS.

---

## 02. Existing System Audit

### Repository and Directory Structure
- `src/app/`: Next.js 16 App Router hierarchy containing `[locale]/(site)` public routes, `(auth)` routes, and protected dashboards (`admin`, `doctor`, `nurse`, `patient`, `staff`).
- `src/app/api/`: **55 distinct `route.ts` endpoint files** across 21 functional domains (fully reconciled in Section 17).
- `src/actions/`: **6 Server Action files**:
  1. `src/actions/auth.ts`
  2. `src/actions/contact.ts`
  3. `src/actions/register.ts`
  4. `src/actions/risk-actions.ts`
  5. `src/actions/doctor/create-prescription.ts`
  6. `src/actions/doctor/generate-prescription.ts`
- `src/middleware.ts`: Hybrid middleware combining `clerkMiddleware` and `next-intl/middleware`.
- `src/lib/`: Shared utilities (`pdf-generator.ts`, `prisma.ts`, `cloudinary.ts`, `gemini.ts`, `ocr.ts`, `email.ts`).
- `prisma/`: `schema.prisma` defining 16 models and PostgreSQL connection configuration.

### Frameworks, Dependencies, and Versions
- **Core Runtime:** Node.js 20+, Next.js `16.0.10`, React `19.0.0`.
- **Database & ORM:** `@prisma/client` `5.22.0`, `@prisma/adapter-neon` `5.22.0`, `@neondatabase/serverless` `0.10.0`.
- **Authentication & Cryptography:** `argon2` `0.44.0`, `bcryptjs` `3.0.3`, `next-auth` `5.0.0-beta.30`, `@clerk/nextjs` `6.36.5`.
- **Heavy Utilities:** `puppeteer-core` `24.43.1`, `@sparticuz/chromium` `149.0.0`.
- **AI & External APIs:** `@google/genai` `1.38.0`, `@google/generative-ai` `0.24.1`, `@google-cloud/vision` `5.3.4`, `cloudinary` `2.8.0`, `resend` `6.12.4`.
- **Styling & UI:** `tailwindcss` `4`, `@radix-ui/*`, `framer-motion` `12.23.26`, `gsap` `3.15.0`, `lucide-react` `0.554.0`.

### Password Hash Audit: Ground-Truth Findings
Inspection of the repository reveals that the platform currently uses **two separate password-hashing algorithms**:
1. **Patient Accounts:** Authenticated via `bcryptjs` (salt rounds 10 or 12) in `src/actions/register.ts`, `src/app/api/patient/registration/route.ts`, and `src/auth.ts` (lines 53–55).
2. **Staff, Doctors & Admin Accounts:** Authenticated via `argon2` (Argon2id/Argon2i) in `src/app/api/user/registration/route.ts`, `src/app/api/doctor/change-password/route.ts`, `src/app/api/dashboard/doctors/route.ts`, and `src/auth.ts` (lines 83–86).

> [!CRITICAL]
> The Go backend must implement a **hybrid password verification module** capable of dispatching verification based on the hash prefix (`$argon2id$` vs `$2a$/$2b$`). Standardizing solely on bcrypt would lock out all administrative and medical staff accounts.

---

## 03. Evidence and Verification

| Item / Finding | Evidence Source | Confidence | Status |
| :--- | :--- | :--- | :--- |
| **Argon2 Staff Password Hashing** | [src/auth.ts:83-86](file:///d:/Codes/GO/Heal-cancer/src/auth.ts#L83-L86), `src/app/api/user/registration/route.ts:29` | 100% | Confirmed Fact |
| **Bcrypt Patient Password Hashing** | [src/auth.ts:53-55](file:///d:/Codes/GO/Heal-cancer/src/auth.ts#L53-L55), `src/actions/register.ts:37` | 100% | Confirmed Fact |
| **Chromium Memory Spikes** | [src/lib/pdf-generator.ts:1-29](file:///d:/Codes/GO/Heal-cancer/src/lib/pdf-generator.ts#L1-L29) | 100% | Confirmed Fact |
| **Middleware Disabling via Static Export** | [src/middleware.ts:1-38](file:///d:/Codes/GO/Heal-cancer/src/middleware.ts#L1-L38) & Next.js Docs | 100% | Confirmed Risk |
| **Reconciled Route Manifest (55 Routes)** | [src/app/api/](file:///d:/Codes/GO/Heal-cancer/src/app/api) (PowerShell child-item scan) | 100% | Confirmed Fact |
| **Reconciled Server Actions (6 Files)** | [src/actions/](file:///d:/Codes/GO/Heal-cancer/src/actions) (Directory audit) | 100% | Confirmed Fact |
| **Neon External DB Target** | [prisma/schema.prisma:8-9](file:///d:/Codes/GO/Heal-cancer/prisma/schema.prisma#L8-L9) | 100% | Confirmed Fact |
| **Cloudinary Media Store** | [src/lib/cloudinary.ts:1-35](file:///d:/Codes/GO/Heal-cancer/src/lib/cloudinary.ts) | 100% | Confirmed Fact |

---

## 04. Requirements and Acceptance Criteria

### Functional Requirements
1. **API Parity:** The Go backend must implement all 55 endpoints documented in the manifest in Section 17.
2. **Hybrid Authentication Strategy:**
   - Single standard endpoint `/api/v1/auth/login` supporting both Medical Staff (`User` / `Doctor`) and `Patient` logins.
   - Dual-verifier engine inspecting hash format prefix:
     - Prefix `$argon2id$` / `$argon2i$` -> verified via `alexedwards/argon2id`.
     - Prefix `$2a$` / `$2b$` / `$2y$` -> verified via `golang.org/x/crypto/bcrypt`.
   - All newly generated or updated passwords standardized on `argon2id`.
   - HttpOnly, Secure, SameSite=Lax cookie issuance with Bearer token header support.
3. **Native PDF Generation:**
   - Pure Go `maroto` builder in `/backend/pkg/pdf`.
   - Prescription PDFs must visually match the layout of `src/lib/pdf-generator.ts` with <15 MB peak RSS and <100ms render time.
4. **Static SEO Pre-rendering (or Fallback):**
   - All public pages (`/about`, `/blogs`, `/blogs/[slug]`, `/services`, `/contact`, `/pricing`, `/medicines`) must deliver pre-rendered semantic HTML to Googlebot.
5. **Interactive Portals:**
   - Protected portals (`/doctor/*`, `/patient/*`, `/admin/*`, `/nurse/*`) function as client-side authenticated SPAs calling the Go API.

### Non-Functional Requirements & Performance Targets (Measured Workload)
- **Workload Definition:** 25 requests/second (mix of 80% static cached HTML/assets, 15% read API queries, 5% write/auth operations) over a 10-minute continuous run.
- **Maximum System RSS Under Workload:** ≤ 480 MB across OS, PostgreSQL, Caddy, and Go.
- **PostgreSQL Buffer Pool:** `shared_buffers = 32MB`, `work_mem = 2MB`, `max_connections = 25`.
- **Latency Percentiles:** Under load, p50 ≤ 20ms, p95 ≤ 80ms, p99 ≤ 150ms for Go API queries.
- **Storage Envelope:** Total disk consumption ≤ 7.5 GB out of 15 GB (including OS, 2 GB swapfile, binaries, WAL, logs, and database).

---

## 05. Architecture and Technical Design

### Component Interaction Architecture

```
                       User Browser / Googlebot
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────┐
│     DigitalOcean Droplet (1 GB RAM / 15 GB NVMe / Linux)        │
│                                                                 │
│   ┌─────────────────────────────────────────────────────────┐   │
│   │ Caddy Web Server (Port 80/443)                 ~20 MB   │   │
│   │ • Auto-SSL via Let's Encrypt                            │   │
│   │ • Gzip & Zstandard on-the-fly, precompressed .br files  │   │
│   │ • Serves /opt/healcancer/current/public_html            │   │
│   │ • Reverse proxies /api/* -> 127.0.0.1:8080              │   │
│   └───────────────┬─────────────────────────┬───────────────┘   │
│                   │                         │                   │
│          /api/*   │                         │  Static HTML/JS   │
│                   ▼                         ▼                   │
│   ┌────────────────────────┐      ┌─────────────────────────┐   │
│   │ Go Backend API         │      │ Static Client Bundle    │   │
│   │ (Port 8080)    ~35 MB  │      │ (Served directly        │   │
│   │ • Chi Router           │      │  by Caddy from disk)    │   │
│   │ • pgx Connection Pool  │      │  0 MB Node Runtime      │   │
│   │ • Native Maroto PDF    │      └─────────────────────────┘   │
│   │ • cgroup cap: 80 MB    │                                    │
│   └───────────────┬────────┘                                    │
│                   │ Local Unix Socket / 127.0.0.1:5432          │
│                   ▼                                             │
│   ┌─────────────────────────────────────────────────────────┐   │
│   │ PostgreSQL 16 (Local NVMe Storage)              ~60 MB  │   │
│   │ • shared_buffers = 32MB                                 │   │
│   │ • max_connections = 25                                  │   │
│   │ • work_mem = 2MB (prevents multi-sort explosion)        │   │
│   │ • cgroup cap: 120 MB                                    │   │
│   └─────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

### Authoritative Deployment Directory Layout
To resolve previous path ambiguities, all components follow a single authoritative layout:
```
/opt/healcancer/
├── current -> /opt/healcancer/releases/v1.2.0   # Active atomic symlink
├── releases/
│   ├── v1.1.9/
│   └── v1.2.0/
│       ├── bin/
│       │   └── server                          # Compiled Go binary
│       ├── public_html/                        # Next.js static export bundle (Caddy document root)
│       └── migrations/                         # SQL migration files
├── shared/
│   ├── env                                     # Secrets (chmod 600, root:healcancer)
│   └── logs/                                   # Audit logs and application logs
└── backups/                                    # Local temporary dump cache (max 2 dumps)
```

### PostgreSQL Low-Memory Tuning Specification (`/etc/postgresql/16/main/postgresql.conf`)
```ini
# Tuned for 1 GB Physical RAM VPS with multiple processes
shared_buffers = 32MB
work_mem = 2MB                   # Limits memory multiplication in complex queries
maintenance_work_mem = 16MB
effective_cache_size = 128MB
wal_buffers = 2MB
max_connections = 25             # Hard ceiling
checkpoint_completion_target = 0.9
default_statistics_target = 50
random_page_cost = 1.1          # Optimized for NVMe SSD
log_min_duration_statement = 250 # Log queries taking > 250ms
```

---

## 06. Implementation Breakdown (Phased Sequence)

```mermaid
graph TD
    P0["Phase 0: Feasibility & Manifest Audit"] --> P1["Phase 1: DB Migration Rehearsal"]
    P1 --> P2["Phase 2: Go Backend Foundation & Hybrid Auth"]
    P2 --> P3["Phase 3: API & Business Logic Parity"]
    P3 --> P4["Phase 4: Frontend Adaptation & Static Export"]
    P4 --> P5["Phase 5: Deployment, Observability & Benchmarks"]
    P5 --> P6["Phase 6: Production Cutover & Validation"]
```

### Phase 0: Feasibility, Comprehensive Audit & Proof-of-Concept
- **Task 0.1:** Execute a dry-run Next.js static export test on the current repository. Identify every route or component that fails build compilation.
- **Task 0.2:** Audit `next-intl` compatibility with `output: 'export'`. Confirm whether pre-rendering all locales via `generateStaticParams` satisfies SEO requirements without runtime middleware. If blocked, formally trigger Fallback Option A or B.
- **Task 0.3:** Test password verification parity on representative database sample hashes:
  - 10 sample `bcrypt` patient hashes verified via `golang.org/x/crypto/bcrypt`.
  - 10 sample `argon2` staff/doctor hashes verified via `alexedwards/argon2id`.
- **Task 0.4:** Build a standalone Go proof-of-concept for `maroto` PDF generation matching the prescription layout. Measure peak memory allocation.
- *Gate 0 Definition of Done:* Proof-of-concept reports committed to `docs/feasibility/` showing static export passes (or fallback selected), hybrid password verification passes 100%, and Go PDF generation allocates <15 MB. No production changes allowed prior to passing.

### Phase 1: Database Migration Rehearsal & Schema Parity
- **Task 1.1:** Write the complete raw PostgreSQL DDL migration in `backend/migrations/000001_init_schema.up.sql` reflecting all 16 Prisma models, enums, indexes, and constraints.
- **Task 1.2:** Rehearse the schema deployment on a local/staging PostgreSQL 16 database. Verify all tables, default values, sequences, and foreign keys.
- **Task 1.3:** Execute a full export from Neon PostgreSQL using `pg_dump --data-only --no-owner` and restore into the staging database.
- **Task 1.4:** Execute automated row count, foreign-key integrity, and enum validation scripts.
- **Task 1.5:** Test full restoration from backup to prove Disaster Recovery capability.
- *Gate 1 Definition of Done:* Zero data discrepancies between Neon and staging DB; restoration script runs to completion with zero constraint violations.

### Phase 2: Go Backend Foundation, Security & Authentication
- **Task 2.1:** Scaffold `/backend` Go module with `go-chi/chi/v5`, `jackc/pgx/v5`, `golang-jwt/jwt/v5`, `golang.org/x/crypto`, and `alexedwards/argon2id`. (CI target: supported Go release 1.22/1.23).
- **Task 2.2:** Implement database connection pool (`internal/database/db.go`) with max 10 open connections, 2 idle connections, and connection lifetime limits.
- **Task 2.3:** Implement hybrid password verification and hashing in `pkg/hasher` supporting both Argon2id and Bcrypt.
- **Task 2.4:** Implement secure JWT token management with HttpOnly cookie issuance, CSRF double-submit protection, and Bearer token fallback.
- **Task 2.5:** Implement Role-Based Access Control (RBAC) middleware verifying roles against the authorization matrix (Section 08).
- **Task 2.6:** Implement tamper-evident audit logging middleware for sensitive clinical endpoints.
- *Gate 2 Definition of Done:* Auth test suite passes with 100% success across all roles and hash formats; invalid credentials and expired tokens rejected.

### Phase 3: API & Business-Logic Parity
- **Task 3.1:** Implement all 55 route handlers cataloged in the Section 17 manifest.
- **Task 3.2:** Implement native Go prescription PDF generator in `pkg/pdf` using `maroto`.
- **Task 3.3:** Integrate external APIs: Cloudinary image uploads, Google Cloud Vision OCR, Gemini 1.5 report analysis, and Resend transactional emails.
- *Gate 3 Definition of Done:* All 55 inventoried routes pass automated integration tests matching existing response contracts.

### Phase 4: Frontend Adaptation, Static Export & SEO
- **Task 4.1:** Create unified API client in `src/lib/api-client.ts` with error handling, token management, and base URL resolution.
- **Task 4.2:** Refactor all 6 Server Action files in `src/actions/` to use client-side `fetch` against the Go API.
- **Task 4.3:** Refactor authenticated portals (`/doctor`, `/patient`, `/admin`, `/nurse`) into client-side SPAs using client hooks and React state.
- **Task 4.4:** Configure `next.config.ts` for `output: 'export'` (or selected fallback). Implement `generateStaticParams` for all locale-based public routes (`[locale]/(site)`).
- **Task 4.5:** Execute full static compilation: `npm run build` must generate complete `/out` directory with zero runtime Node dependencies.
- *Gate 4 Definition of Done:* Static export passes cleanly; all public pages contain pre-rendered semantic HTML with meta tags; all portals authenticate and render via client-side API.

### Phase 5: Deployment, Observability & Benchmarks
- **Task 5.1:** Provision DigitalOcean Droplet (Debian 12), create 2 GB swapfile, configure UFW firewall (allow 80, 443, SSH).
- **Task 5.2:** Install PostgreSQL 16, apply low-memory configuration, configure local Unix socket access.
- **Task 5.3:** Create unprivileged system user `healcancer` and configure systemd service with calibrated cgroup limits (`MemoryHigh=70M`, `MemoryMax=80M`).
- **Task 5.4:** Install Caddy v2, configure `/etc/caddy/Caddyfile` for automated TLS, static delivery from `/opt/healcancer/current/public_html`, and `/api/*` reverse proxy.
- **Task 5.5:** Setup GitHub Actions CI/CD to build Go binary and static export, deploying atomically via SSH and symlinks.
- **Task 5.6:** Execute load benchmark: Run 25 req/sec workload for 10 minutes. Monitor memory pressure, PSI, cgroups, CPU, and swap.
- *Gate 5 Definition of Done:* Total Droplet RSS remains under 480 MB; zero OOM kills; zero sustained swap thrashing.

### Phase 6: Production Cutover & Recovery Validation
- **Task 6.1:** Announce maintenance window; enact write-freeze on existing application.
- **Task 6.2:** Execute final delta sync of data from Neon PostgreSQL to local PostgreSQL.
- **Task 6.3:** Verify row counts, sequences, and record integrity between Neon and local DB.
- **Task 6.4:** Switch DNS records to point to DigitalOcean Droplet IP.
- **Task 6.5:** Perform comprehensive live smoke testing across all roles.
- **Task 6.6:** Verify automated off-site backup cron executes and uploads encrypted backup.
- *Gate 6 Definition of Done:* All critical patient and doctor workflows verified live; DNS propagated; release-gate checklist signed off.

---

## 07. Testing and Quality Assurance

### Testing Categories
1. **Password Verification Parity:** Automated test asserting that existing bcrypt and argon2 hashes authenticate identically in Go.
2. **API Contract Verification:** Automated comparison of JSON responses between existing Next.js API and new Go API for identical inputs.
3. **PDF Generation Benchmark:**
   - Generate 100 sample prescriptions with varying test lists and notes.
   - Assert render time < 100ms per PDF; assert peak process RSS increases by < 15 MB during generation.
4. **PostgreSQL Connection Pool Stress Test:**
   - Simulate 50 concurrent API requests to heavy endpoints.
   - Verify connection pool never exceeds 10 connections; verify zero pool exhaustion timeouts.
5. **SEO & Static HTML Crawl:**
   - Crawl the exported `/out` folder with an automated crawler.
   - Assert 200 OK on all public pages, verify `<title>`, `<meta name="description">`, OpenGraph tags, and canonical links.

---

## 08. Security, Data Integrity, and Failure Handling

### Patient-Data Security Controls
- **Tamper-Evident Audit Logging:** Every read, creation, or mutation of `Patient`, `PatientHistory`, `ReportAnalysis`, or `TreatmentPlan` writes a structured audit log entry (timestamp, actor ID, actor role, IP address, action, resource ID) to `/opt/healcancer/shared/logs/audit.log`.
  - Permissions: Restricted to `root:healcancer` mode `0640` with append-only attribute (`chattr +a`).
  - Integrity: Daily rotation calculates a SHA-256 checksum and streams encrypted logs to remote off-site storage.
- **CSRF Defense:** Cookie-based authentication utilizes `SameSite=Lax` along with custom request header validation (`X-Requested-With: HealCancerApp` or CSRF token).
- **Rate Limiting:**
  - Login attempts: Max 5 attempts per 15 minutes per IP.
  - OCR / AI endpoints: Max 10 requests per minute per authenticated user.
  - PDF Generation: Max 15 requests per minute per doctor.
- **Backup Encryption:** Database backups are encrypted with GPG using an asymmetric public key before leaving the Droplet. Decryption keys are stored strictly off-server.

### Authorization Matrix
| Role | Public Pages | Own Patient Records | Any Patient Records | Blog Draft | Blog Approve | Treatment Plans | Risk Status | User Admin |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Anonymous** | Read | None | None | None | None | None | Submit | None |
| **PATIENT** | Read | Read/Write | None | Comment | None | Read Own | None | None |
| **NURSE** | Read | None | Read | None | None | None | Update | None |
| **DOCTOR** | Read | None | Read | Write | None | Full Control | None | None |
| **ADMIN** | Read | None | None | Full Control | Full Control | None | None | Read/Write |
| **SUPERADMIN** | Read | Read | Read | Full Control | Full Control | Read | Full Control | Full Control |

---

## 09. Deployment, Rollback, and Compatibility

### Backward-Compatible Schema Strategy (Expand Before Contract)
To prevent database migrations from breaking the previous release binary during an emergency rollback:
1. **Additive Phase (Deploy First):** New columns must be added as nullable or with safe defaults. No existing columns or tables may be dropped or renamed in the same release.
2. **Application Switch:** The new application binary is deployed and verified against the updated schema.
3. **Subsequent Cleanup Phase (Contract Later):** Unused columns or deprecated tables are removed only in a subsequent release after the new version has run stably in production.

### Atomic Deployment Sequence
```bash
# 1. CI runner builds artifacts
npm run build # Generates public_html bundle
GOOS=linux GOARCH=amd64 go build -ldflags="-w -s" -o server ./cmd/api

# 2. Deploy to versioned directory on VPS
RELEASE_TAG=$(date +%Y%m%d%H%M%S)
ssh deploy@vps "mkdir -p /opt/healcancer/releases/$RELEASE_TAG/bin"
rsync -avz out/ deploy@vps:/opt/healcancer/releases/$RELEASE_TAG/public_html
rsync -avz server deploy@vps:/opt/healcancer/releases/$RELEASE_TAG/bin/server
rsync -avz backend/migrations/ deploy@vps:/opt/healcancer/releases/$RELEASE_TAG/migrations

# 3. Apply backward-compatible migrations
/opt/healcancer/bin/migrate -path /opt/healcancer/releases/$RELEASE_TAG/migrations -database "$DATABASE_URL" up

# 4. Atomic symlink switch (switches both backend and frontend simultaneously)
ln -sfn /opt/healcancer/releases/$RELEASE_TAG /opt/healcancer/current

# 5. Restart API service & reload Caddy
sudo systemctl restart healcancer-api
sudo systemctl reload caddy

# 6. Run automated health check; rollback if unhealthy
curl -f http://127.0.0.1:8080/api/v1/health || /opt/healcancer/bin/rollback.sh
```

### Rollback Strategy
- The previous release directory is preserved at `/opt/healcancer/releases/<previous_tag>`.
- In case of critical failure, `rollback.sh` points `/opt/healcancer/current` back to the previous release symlink and restarts services in < 5 seconds.
- Because database migrations follow the "Expand before Contract" rule, the previous binary will execute cleanly against the schema without column errors.

---

## 10. Traceability, Progress, and Final Handoff

### Requirement-to-Task-to-Test Mapping
| Requirement | Phase & Task | Validation Test |
| :--- | :--- | :--- |
| Low Memory (≤ 480 MB Under Load) | Task 5.2, 5.3, 5.6 | 10-minute continuous benchmark |
| Zero Node.js on VPS | Task 4.4, 5.4 | Process table audit (`pgrep node` returns 0) |
| Native PDF Generation | Task 3.2 | Unit test `TestGeneratePrescriptionPDF` |
| Local Database Migration | Task 1.1, 1.3, 6.2 | Row count and checksum assertion |
| Hybrid Auth Compatibility | Task 0.3, 2.3 | Bcrypt & Argon2 dual-verifier test |
| Tamper-Evident Audit Logging | Task 2.6 | Audit log generation & checksum inspection |

---

## 11. Repository Rules and Coding Standards

- **Go Code Standards:** Format strictly with `gofmt`. All packages must pass `golangci-lint` and `govulncheck`.
- **Database Safety:** All queries must use parameterized placeholders (`$1, $2`). Dynamic SQL string concatenation is strictly forbidden.
- **Transactions:** Any operation mutating multiple related tables must execute within a `pgx.Tx` transaction block.
- **Zero-Node Production Policy:** No Node.js binaries, `npm`, or `node_modules` may be installed on the production VPS.
- **Frontend Preservations:** Do not delete existing UI components or rewrite Tailwind CSS styling. Only replace server communication layers.

---

## 12. Impact and Regression Analysis

- **Patient Portal:** Transitioning from Server Actions to client-side API fetches must preserve validation error messaging in forms.
- **Doctor Prescription Flow:** Doctors must experience instant PDF generation without browser timeouts.
- **Localization:** `next-intl` static export must ensure all URLs (e.g. `/en/about`, `/hi/about`) remain indexed and functional.
- **Blog Publishing:** The approval and rejection workflows between Doctors, Authors, and Superadmins must maintain existing state transitions.

---

## 13. Agent Execution Protocol

Any autonomous coding agent executing this migration must follow these mandatory rules:
1. **Pass Phase 0 First:** Complete all Phase 0 feasibility benchmarks before modifying existing application logic or schemas.
2. **Inspect Before Modifying:** Read the existing route handler and component code before generating the corresponding Go handler or API client.
3. **Work in Strict Dependency Order:** Never implement API handlers before the database repository and models are compiled and tested.
4. **Never Overwrite Without Backup:** Never delete or overwrite working code in `src/app/api` until the corresponding Go handler passes integration tests.
5. **Halt on Missing Context:** If an undocumented business rule or secret is discovered, halt execution and request user clarification.

---

## 14. Risk Register and Decision Log

### Technical Risks and Mitigations
| Risk | Severity | Likelihood | Mitigation Strategy |
| :--- | :--- | :--- | :--- |
| **Sustained Swapping Latency** | High | Low | Enforce systemd cgroup limits on Go (80M) and Postgres (120M); monitor swap I/O. |
| **Next-intl Static Export Blockers** | High | Medium | Addressed in Phase 0 feasibility gate; fallback options documented in Section 01. |
| **Data Drift During Cutover** | Medium | Low | Enforce maintenance write-freeze and checksum validation prior to DNS switch. |
| **Disk Space Exhaustion** | High | Low | Strict WAL size limits (1 GB), daily backup pruning, and remote backup offloading. |

### Settled Architectural Decisions
- **Decision:** Replace Neon with self-hosted PostgreSQL 16 on local NVMe.
  - *Evidence:* Cuts query latency from ~80ms to <1ms; eliminates external cost; fits in ~60 MB RAM with tuning.
- **Decision:** Replace Puppeteer/Chromium with native Go `maroto`.
  - *Evidence:* Eliminates 350–500 MB memory spikes; reduces PDF generation time by >90%.
- **Decision:** Dual-verifier authentication engine (Argon2id + Bcrypt).
  - *Evidence:* Reconciles ground-truth repository audit showing separate hash algorithms for staff vs patients.

---

## 15. Final Verification and Release Gate

Before the migration is marked complete and production traffic is cut over, verified evidence must be documented for every item in this checklist:

- [ ] **Gate 1 (Inventory Parity):** All 55 original API routes and 6 Server Action files audited, implemented in Go, and verified.
- [ ] **Gate 2 (SEO Pre-rendering):** All required public pages exported to static HTML and crawled with 100% 200 OK responses.
- [ ] **Gate 3 (Authentication Security):** Both Bcrypt (patient) and Argon2 (staff) password hashes, user roles, and RBAC matrix rules tested and verified.
- [ ] **Gate 4 (Database Integrity):** Record counts, relationships, and sequences verified between Neon and local PostgreSQL.
- [ ] **Gate 5 (Disaster Recovery):** Full backup creation and restoration rehearsed successfully on a separate environment.
- [ ] **Gate 6 (PDF Performance):** Native Go PDF generation tested under concurrent load with peak memory < 15 MB.
- [ ] **Gate 7 (System Capacity):** 10-minute continuous load test demonstrates total Droplet memory remains ≤ 480 MB with zero OOM events.
- [ ] **Gate 8 (Security & Audit):** CSRF protection, secure cookie flags, rate limiting, and tamper-evident audit logging verified.
- [ ] **Gate 9 (Rollback Rehearsal):** Automated rollback procedure and backward-compatible schema migration tested and verified in staging.
- [ ] **Gate 10 (Operations & Alerts):** System monitoring, swap alerts, and backup-failure notifications active and verified.

---

## 16. Multi-Application Capacity and Resource Governance

To safely achieve the goal of running **2–3 web applications** on this single 1 GB RAM VPS in the future, the server operates under strict, provisional capacity governance.

### Global VPS Resource Envelope (Planning Model)
```
Total Physical RAM: 1,024 MB
├── OS Baseline + System Services:    ~130 MB
├── Caddy Shared Reverse Proxy:       ~20 MB
├── PostgreSQL Shared Engine:         ~60 MB
├── Heal-Cancer Application Budget:   ~80 MB
├── System Kernel & Cache Reserve:    ~300 MB  (MANDATORY HARD BUFFER)
└── Provisional Unallocated Buffer:   ~434 MB
```

### Application Profile Classification
1. **Profile A (Static Website Only):** Pre-compiled HTML/CSS/JS served directly by Caddy.
   - Resource demand: ~0 MB additional RAM, ~50 MB disk.
2. **Profile B (Static Frontend + Go API):** Static UI served by Caddy + isolated Go binary.
   - Resource demand: ~25–40 MB RAM (systemd capped), ~150 MB disk, shared PostgreSQL database.
3. **Profile C (Heavy Dynamic / Background Worker):** Applications requiring Node.js, Python, Chromium, Redis, or dedicated database engines.
   - **Admission Policy:** PROHIBITED. Profile C applications must not be deployed to this 1 GB Droplet.

### Capacity Admission Rule for Future Applications
> [!NOTE]
> All application capacity counts are strictly provisional planning targets, not guarantees. No secondary application may be admitted to the Droplet until:
> 1. Heal-Cancer has run in production for at least 14 days with zero OOM events.
> 2. Sustained swap usage remains below 50 MB during peak hours.
> 3. The candidate application declares its resource budget and passes a synthetic whole-server load test demonstrating peak RSS ≤ 50 MB without increasing host memory pressure.

---

## 17. Complete Endpoint and Feature Inventory (Reconciled Manifest)

This comprehensive inventory maps every single one of the **55 existing `route.ts` handlers** and **6 Server Action files** to its replacement Go handler.

### 1. Authentication & Users
| Original Path | Method | Existing File | Target Go Handler | Test Type |
| :--- | :---: | :--- | :--- | :--- |
| `/api/auth/[...nextauth]` | POST/GET | `src/app/api/auth/[...nextauth]/route.ts` | `handlers.AuthLogin / AuthLogout` | Integration |
| `/api/auth/change-password` | POST | `src/app/api/auth/change-password/route.ts` | `handlers.AuthChangePassword` | Integration |
| `/api/user/me` | GET | `src/app/api/user/me/route.ts` | `handlers.UserGetMe` | Unit/Auth |
| `/api/user/registration` | POST | `src/app/api/user/registration/route.ts` | `handlers.UserRegisterStaff` | Integration |
| `/api/users` | GET | `src/app/api/users/route.ts` | `handlers.UsersList` | Integration |

### 2. Patient Services
| Original Path | Method | Existing File | Target Go Handler | Test Type |
| :--- | :---: | :--- | :--- | :--- |
| `/api/patient/registration` | POST | `src/app/api/patient/registration/route.ts` | `handlers.PatientRegister` | Integration |
| `/api/patient/external-registration` | POST | `src/app/api/patient/external-registration/route.ts` | `handlers.PatientExternalRegister` | Integration |
| `/api/patient/profile` | GET/PUT | `src/app/api/patient/profile/route.ts` | `handlers.PatientProfile` | Integration |
| `/api/patient/history` | GET/POST | `src/app/api/patient/history/route.ts` | `handlers.PatientHistory` | Integration |
| `/api/patient/dashboard` | GET | `src/app/api/patient/dashboard/route.ts` | `handlers.PatientDashboard` | Integration |
| `/api/patient/reports` | GET | `src/app/api/patient/reports/route.ts` | `handlers.PatientReports` | Integration |
| `/api/patient/reports-with-analysis` | GET | `src/app/api/patient/reports-with-analysis/route.ts` | `handlers.PatientReportsWithAnalysis` | Integration |
| `/api/patient/upload-prescription` | POST | `src/app/api/patient/upload-prescription/route.ts` | `handlers.PatientUploadPrescription` | Integration |
| `/api/patient/upload` | POST | `src/app/api/patient/upload/route.ts` | `handlers.PatientUploadFile` | Integration |
| `/api/patient/analyze` | POST | `src/app/api/patient/analyze/route.ts` | `handlers.PatientAnalyzeGemini` | Mocked External |
| `/api/patient/already-diagnosed` | POST | `src/app/api/patient/already-diagnosed/route.ts` | `handlers.PatientAlreadyDiagnosed` | Integration |
| `/api/patient/journey` | GET | `src/app/api/patient/journey/route.ts` | `handlers.PatientJourney` | Integration |
| `/api/patient/contact` | POST | `src/app/api/patient/contact/route.ts` | `handlers.PatientContact` | Integration |
| `/api/patient/recover-id` | POST | `src/app/api/patient/recover-id/route.ts` | `handlers.PatientRecoverID` | Integration |

### 3. Clinical Staff (Doctor & Nurse)
| Original Path | Method | Existing File | Target Go Handler | Test Type |
| :--- | :---: | :--- | :--- | :--- |
| `/api/doctor/treatment` | GET/POST | `src/app/api/doctor/treatment/route.ts` | `handlers.DoctorTreatment` | Integration |
| `/api/doctor/prescription` | POST | `src/app/api/doctor/prescription/route.ts` | `handlers.DoctorPrescription` | PDF Benchmark |
| `/api/doctor/change-password` | POST | `src/app/api/doctor/change-password/route.ts` | `handlers.DoctorChangePassword` | Unit |
| `/api/nurse/risk-assessments` | GET | `src/app/api/nurse/risk-assessments/route.ts` | `handlers.NurseListRisk` | Integration |
| `/api/nurse/update-risk-status` | PUT | `src/app/api/nurse/update-risk-status/route.ts` | `handlers.NurseUpdateRiskStatus` | Integration |

### 4. Content, Blogs & Medical Review
| Original Path | Method | Existing File | Target Go Handler | Test Type |
| :--- | :---: | :--- | :--- | :--- |
| `/api/blogs` | GET/POST | `src/app/api/blogs/route.ts` | `handlers.BlogsListAndCreate` | Integration |
| `/api/blogs/[id]` | GET/PUT/DEL | `src/app/api/blogs/[id]/route.ts` | `handlers.BlogDetail` | Integration |
| `/api/blogs/admin` | GET | `src/app/api/blogs/admin/route.ts` | `handlers.BlogsAdminList` | Integration |
| `/api/blogs/pending` | GET | `src/app/api/blogs/pending/route.ts` | `handlers.BlogsPendingList` | Integration |
| `/api/blogs/[id]/submit` | POST | `src/app/api/blogs/[id]/submit/route.ts` | `handlers.BlogSubmit` | Unit |
| `/api/blogs/[id]/approve` | POST | `src/app/api/blogs/[id]/approve/route.ts` | `handlers.BlogApprove` | Unit |
| `/api/blogs/[id]/reject` | POST | `src/app/api/blogs/[id]/reject/route.ts` | `handlers.BlogReject` | Unit |
| `/api/blogs/[id]/feature` | POST | `src/app/api/blogs/[id]/feature/route.ts` | `handlers.BlogFeature` | Unit |
| `/api/authors` | GET/POST | `src/app/api/authors/route.ts` | `handlers.AuthorsListAndCreate` | Integration |
| `/api/authors/[id]` | GET/PUT/DEL | `src/app/api/authors/[id]/route.ts` | `handlers.AuthorDetail` | Integration |
| `/api/reviewers` | GET/POST | `src/app/api/reviewers/route.ts` | `handlers.ReviewersListAndCreate` | Integration |
| `/api/reviewers/profile` | GET/POST | `src/app/api/reviewers/profile/route.ts` | `handlers.ReviewerProfile` | Integration |
| `/api/reviewers/profile/[id]` | GET/PUT | `src/app/api/reviewers/profile/[id]/route.ts` | `handlers.ReviewerProfileDetail` | Integration |
| `/api/comments` | GET/POST | `src/app/api/comments/route.ts` | `handlers.CommentsListAndCreate` | Integration |
| `/api/comments/like` | POST | `src/app/api/comments/like/route.ts` | `handlers.CommentLike` | Unit |

### 5. AI, Risk Calculation & External Integrations
| Original Path | Method | Existing File | Target Go Handler | Test Type |
| :--- | :---: | :--- | :--- | :--- |
| `/api/ai/analyze-history` | POST | `src/app/api/ai/analyze-history/route.ts` | `handlers.AIAnalyzeHistory` | Mocked External |
| `/api/ai/analyze-reports` | POST | `src/app/api/ai/analyze-reports/route.ts` | `handlers.AIAnalyzeReports` | Mocked External |
| `/api/risk-men` | POST | `src/app/api/risk-men/route.ts` | `handlers.RiskMenCalculate` | Unit/Algorithm |
| `/api/risk-women` | POST | `src/app/api/risk-women/route.ts` | `handlers.RiskWomenCalculate` | Unit/Algorithm |
| `/api/ocr` | POST | `src/app/api/ocr/route.ts` | `handlers.VisionOCRExtract` | Mocked External |
| `/api/chatbot` | POST | `src/app/api/chatbot/route.ts` | `handlers.ChatbotGemini` | Mocked External |
| `/api/maps/nearby-places` | GET | `src/app/api/maps/nearby-places/route.ts` | `handlers.MapsNearbyPlaces` | Mocked External |
| `/api/maps/key` | GET | `src/app/api/maps/key/route.ts` | `handlers.MapsGetKey` | Unit |
| `/api/upload/image` | POST | `src/app/api/upload/image/route.ts` | `handlers.UploadImageCloudinary` | Integration |
| `/api/upload/patient-avatar` | POST | `src/app/api/upload/patient-avatar/route.ts` | `handlers.UploadAvatarCloudinary` | Integration |
| `/api/dashboard/doctors` | GET/POST | `src/app/api/dashboard/doctors/route.ts` | `handlers.DashboardDoctors` | Integration |
| `/api/dashboard/doctors/reset-password` | POST | `src/app/api/dashboard/doctors/reset-password/route.ts` | `handlers.DashboardResetDoctorPassword` | Integration |
| `/api/dashboard/users` | GET | `src/app/api/dashboard/users/route.ts` | `handlers.DashboardUsers` | Integration |
| `/api/dashboard-data` | GET | `src/app/api/dashboard-data/route.ts` | `handlers.DashboardDataOverview` | Integration |
| `/api/data` | GET/POST | `src/app/api/data/route.ts` | `handlers.DataRecords` | Integration |
| `/api/test-route` | GET | `src/app/api/test-route/route.ts` | `handlers.HealthCheck` | Ping |

### 6. Next.js Server Actions (All 6 Files)
| Action File | Existing Exports | Refactoring Strategy | Target Go Handler |
| :--- | :--- | :--- | :--- |
| `src/actions/auth.ts` | `loginAction`, `logoutAction` | Client API call | `POST /api/v1/auth/login`, `logout` |
| `src/actions/contact.ts` | `contactAction` | Client API call | `POST /api/v1/patient/contact` |
| `src/actions/register.ts` | `registerAction` | Client API call | `POST /api/v1/patient/registration` |
| `src/actions/risk-actions.ts` | `submitRiskAssessment` | Client API call | `POST /api/v1/risk-men` / `risk-women` |
| `src/actions/doctor/create-prescription.ts` | `createPrescription` | Client API call | `POST /api/v1/doctor/treatment` |
| `src/actions/doctor/generate-prescription.ts` | `generatePrescriptionPDF` | Client API call | `POST /api/v1/doctor/prescription` |

---

## 18. Disaster Recovery and Data Lifecycle

### Objectives
- **Recovery Point Objective (RPO):** Maximum 24 hours of data loss in catastrophic server loss; 0 hours for regular application rollbacks.
- **Recovery Time Objective (RTO):** Full database and API restoration in under 30 minutes on a fresh Droplet.

### Automated Backup Pipeline
1. **Daily Scheduled Backup (Cron at 03:00 UTC):**
   - Dump PostgreSQL database using `pg_dump -Fc healcancer_prod`.
   - Compress with `gzip -9`.
   - Encrypt using GPG with an off-server public key: `gpg --encrypt --recipient ops@healcancer.com`.
   - Stream directly to Cloudflare R2 / AWS S3 using `rclone`.
   - Clean up local temporary files immediately to protect the 15 GB NVMe disk.
2. **Local Retention Policy:**
   - Keep exactly 2 most recent daily encrypted dumps in `/opt/healcancer/backups` (~100 MB).
   - Remote R2 retention: 30 daily backups, 12 monthly backups.
3. **WAL Management & Disk-Full Safeguards:**
   - Set PostgreSQL `wal_keep_size = 256MB` and `max_wal_size = 1GB`.
   - Monitor disk space hourly. If disk usage exceeds 80% (12 GB), trigger an urgent alert and automatically clean old rotated logs and temporary build artifacts.

---

## 19. Monitoring, Alerting, and Operations

### Health & Telemetry Metrics
- **System Telemetry Reporter:**
  - Physical RAM consumption, Available Memory, Swap In/Out rate (`pswpin`, `pswpout`).
  - Linux Pressure Stall Information (`/proc/pressure/memory`, `psi`).
  - Cgroup memory metrics (`memory.current`, `memory.peak`, `memory.events`).
  - Active PostgreSQL connection count (`SELECT count(*) FROM pg_stat_activity`).
  - Go API process RSS and goroutine count.

### Critical Alert Conditions
| Metric | Threshold | Action |
| :--- | :--- | :--- |
| **Available RAM** | < 150 MB for > 2 min | High Priority Alert (Telegram / Webhook) |
| **Sustained Swap Rate** | > 100 pages/sec for > 5 min | High Priority Alert |
| **Disk Space Usage** | > 80% (12 GB) | Warning Alert; trigger auto-cleanup |
| **Disk Space Usage** | > 90% (13.5 GB) | Emergency Alert |
| **Go Process Restart** | Any unhandled panic | Alert + Systemd restart |
| **PostgreSQL Down** | Socket connection failed | Emergency Alert |
| **TLS Expiry** | < 15 days remaining | Warning Alert (if Caddy auto-renew fails) |

---

## 20. Server Isolation and Access Control

### System Hardening on DigitalOcean
1. **Dedicated Service User:**
   - Go API runs under unprivileged system user `healcancer`:
     `useradd --system --no-create-home --shell /bin/false healcancer`
2. **Authoritative Filesystem Permissions:**
   - `/opt/healcancer/current/public_html`: Owned by `caddy:caddy`, permissions `755`.
   - `/opt/healcancer/releases`: Owned by `healcancer:healcancer`, permissions `750`.
   - `/opt/healcancer/shared/env`: Owned by `root:healcancer`, permissions `640`.
3. **Systemd Sandboxing (`/etc/systemd/system/healcancer-api.service`):**
   ```ini
   [Unit]
   Description=HealCancer Go Backend API
   After=network.target postgresql.service

   [Service]
   Type=simple
   User=healcancer
   Group=healcancer
   WorkingDirectory=/opt/healcancer/current
   ExecStart=/opt/healcancer/current/bin/server
   Restart=always
   RestartSec=5s

   # Calibrated Cgroup Resource Limits
   MemoryHigh=70M
   MemoryMax=80M
   CPUQuota=70%

   # Sandboxing Security Flags
   ProtectSystem=strict
   ProtectHome=true
   NoNewPrivileges=true
   PrivateTmp=true
   ProtectKernelTunables=true
   ProtectControlGroups=true
   RestrictAddressFamilies=AF_UNIX AF_INET AF_INET6
   ReadWritePaths=/opt/healcancer/shared/logs

   [Install]
   WantedBy=multi-user.target
   ```
4. **PostgreSQL Access Isolation:**
   - PostgreSQL binds strictly to `127.0.0.1` and local Unix sockets (`/var/run/postgresql`). External network connections disabled (`listen_addresses = 'localhost'`).
   - Dedicated database user `healcancer_app` granted least privilege (no superuser, no `DROP DATABASE`).

---

## 21. Release and Migration State Management

### Release Strategy
- **Versioning:** Semantic versioning (`v1.2.0`, `v1.2.1`) tagged in git.
- **Pruning Policy:** Exactly 2 previous releases retained on disk. Older releases automatically purged by CI deployment script to conserve NVMe space.

---

## 22. Benchmark Methodology and Capacity Forecasting

### Load Benchmark Specification
All capacity claims must be proven using a reproducible benchmarking script (e.g. `k6`) executed from an external machine:
- **Tool:** `k6` load testing script (`tests/load/baseline.js`).
- **Profile:**
  - Ramp up to 25 VUs over 2 minutes.
  - Hold 25 VUs for 8 minutes.
  - Target throughput: 25 requests/second.
  - Request distribution: 60% Static Landing & Blogs, 25% Go API public reads, 10% Authenticated patient queries, 5% Medical staff operations.
- **Recorded Telemetry:**
  - Throughput (RPS) and Error Rate (%).
  - Latency percentiles (p50, p95, p99).
  - Peak Droplet RSS (`free -m`) and swap activity (`vmstat 1`).
  - Linux Pressure Stall Information (`/proc/pressure/memory`).
  - Cgroup memory metrics (`systemd-cgtop`, `memory.current`, `memory.peak`).

### Scaling Triggers (When to Upgrade VPS)
Upgrade the DigitalOcean Droplet from 1 GB ($6/mo) to 2 GB ($12/mo) if:
- Sustained physical RAM exceeds 800 MB during regular traffic.
- Swap I/O activity causes p95 API response times to exceed 300ms.
- Two future applications are admitted and collective memory pressure approaches 850 MB.

---

## 23. Maintenance and Dependency Lifecycle

- **Operating System:** Debian 12 (bookworm) LTS with unattended security upgrades enabled for critical packages.
- **Go Maintenance:** Compile using tested, supported Go releases (Go 1.22 / 1.23). Run `govulncheck ./...` in CI pipeline on every commit.
- **PostgreSQL Updates:** Point releases (e.g. 16.2 to 16.3) installed during scheduled monthly maintenance. Major version upgrades (e.g. 16 to 17) tested on staging first.
- **Caddy Updates:** Upgraded via official Debian repository (`apt upgrade caddy`).
- **Review Schedule:** Monthly automated audit of database table sizes, index bloat, and disk capacity.
