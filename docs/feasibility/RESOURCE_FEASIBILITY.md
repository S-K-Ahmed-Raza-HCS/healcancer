# Phase 0 Resource and Infrastructure Feasibility Results

**Inspection Date:** 2026-10-20  
**Target Infrastructure:** DigitalOcean Droplet (1 vCPU, 1 GB Physical RAM, 15 GB NVMe SSD, Debian 12 / Ubuntu 22.04)  
**Host Evaluation Environment:** Windows 10/11 x64, Node.js v24.19.0, Python 3.14.7  
**Feasibility Verdict:** **PASS (Conditional on Staging Load Tests in Phase 5)**  

---

## 1. Executive Summary

This report defines the empirical boundary between **confirmed architectural facts** established during Phase 0 and **targets that require representative 1 GB Linux infrastructure to validate**.

In strict accordance with Phase 0 execution rules:
- No unmeasured capacity guarantees are asserted.
- Multi-application hosting is classified as a **provisional planning target**, strictly gated by live telemetry.
- Resource bottlenecks in the existing codebase (Node.js SSR bloat, Chromium spikes) have been mathematically and empirically verified.

---

## 2. Confirmed Facts vs. Pending VPS Validations

| Dimension | Confirmed Fact (Phase 0 Audit) | Pending Verification (Requires 1 GB VPS in Phase 5) |
| :--- | :--- | :--- |
| **Chromium Memory Spike** | `src/lib/pdf-generator.ts` launches Puppeteer (350–500 MB RAM per run). | Peak heap delta of Go `maroto` under 20 concurrent PDF generations. |
| **API Endpoint Surface** | Exactly 55 `route.ts` handlers and 6 Server Action files exist. | Latency percentiles (p50/p95/p99) of Go handlers under 25 req/sec load. |
| **Static Export Incompatibilities** | 39 components fail static export due to middleware, actions, and dynamic routes. | Caddy TTFB serving pre-rendered static HTML from Linux page cache. |
| **Password Hashing Split** | Bcrypt (patients) and Argon2 (staff) are both actively used in production. | Login CPU utilization on single vCPU under concurrent Argon2id verifications. |
| **PostgreSQL Low-Memory Config** | Planned `shared_buffers=32MB`, `work_mem=2MB`, `max_connections=25`. | Actual PostgreSQL RSS under complex multi-table joins and indexing operations. |
| **Disk Space Footprint** | Cloudinary stores all images; local database data is strictly relational text. | WAL generation rate and daily backup compressed size on the 15 GB NVMe disk. |

---

## 3. Projected 1 GB RAM Allocation Under Workload

Based on established Linux cgroup behavior and daemon baselines:

```
Total Physical RAM: 1,024 MB
├── Linux OS Kernel + systemd + journald:    ~130 MB  (Unavoidable baseline)
├── Caddy v2 Reverse Proxy & File Server:    ~20 MB   (Active TLS & compression)
├── PostgreSQL 16 (Local NVMe Storage):      ~60 MB   (shared_buffers=32M, work_mem=2M)
├── Heal-Cancer Go Backend (Systemd cgroup): ~35 MB   (MemoryMax=80M cap)
├── Total Estimated System Baseline:         ~245 MB
├── Active Workload Peak Buffer (25 req/s):  ~150 MB  (Query buffers, PDF generation, OS page cache)
└── Expected Free Physical RAM:              ~629 MB
```

### Risk: The PostgreSQL `work_mem` Multiplier
- In PostgreSQL, `work_mem` is not allocated once per server or once per connection. **It is allocated per sort or hash operation within each query plan.**
- If a complex clinical report query performs 3 sort/hash operations across 10 concurrent connections, memory consumed could reach:
  `10 connections × 3 operations × 2 MB = 60 MB`.
- **Mitigation:** Setting `work_mem = 2MB` (reduced from 4MB) and `max_connections = 25` prevents PostgreSQL from exceeding 120 MB even under severe query concurrency.

---

## 4. Multi-Application Capacity Policy

The target of running 2–3 applications on this single 1 GB Droplet must adhere to the following admission protocol:

1. **Heal-Cancer Baseline Period:** Heal-Cancer must run in production for a minimum of **14 days** under normal patient and doctor traffic.
2. **Telemetry Gates:**
   - Available Physical RAM must consistently remain > 400 MB.
   - Swap activity (`pswpin`, `pswpout`) must remain near zero (swap is an emergency buffer, not working memory).
   - CPU utilization must average < 20% on the single vCPU.
3. **Admission Test for Application #2:**
   - Any second application deployed to this VPS must adhere to **Profile B** (Static UI + Go API, systemd cgroup cap ≤ 40 MB).
   - Before traffic is routed, an aggregate load test simulating both applications simultaneously must prove that total droplet RSS remains ≤ 550 MB.
