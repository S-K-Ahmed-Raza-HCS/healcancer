# Rule: Strict Adherence to Heal-Cancer Migration Plan

All autonomous coding agents operating in this repository **must strictly adhere to [MIGRATION_PLAN.md](file:///d:/Codes/GO/Heal-cancer/MIGRATION_PLAN.md) (Version 1.2.0)**.

- **Current Authorization:** Conditional Approval — Phase 0 Only.
- **Prohibited:** Destructive deletions of `src/app/api`, live production database changes, skipping phases, or deviating from Go + Local PostgreSQL + Static Next.js/Caddy architecture.
- **Execution Order:** Phase 0 -> Phase 1 -> Phase 2 -> Phase 3 -> Phase 4 -> Phase 5 -> Phase 6.
- **Auth Strategy:** Hybrid Argon2id (staff) + Bcrypt (patients) password verification.
- **PDF Engine:** Pure Go native `maroto` (<15 MB RAM), no Chromium.
- **Release Gates:** All 10 verification gates in Section 15 of `MIGRATION_PLAN.md` must be satisfied.
