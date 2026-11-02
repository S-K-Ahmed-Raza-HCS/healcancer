# HealCancer Platform - DigitalOcean 1 GB RAM VPS Deployment Guide

This guide details the complete deployment process for the HealCancer platform on a **DigitalOcean Basic Droplet** ($6/mo: 1 vCPU, 1 GB Physical RAM, 15 GB NVMe SSD) running **Ubuntu 22.04 LTS** or **Debian 12**.

It strictly adheres to **[MIGRATION_PLAN.md](file:///d:/Codes/GO/Heal-cancer/MIGRATION_PLAN.md)**:
- **Zero-Node Production Policy**: No Node.js runtime, `npm`, or `pm2` runs on the VPS.
- **Pure Go Binary Backend**: Low memory footprint (~35–50 MB RSS) with cgroup memory caps (`MemoryHigh=70M`, `MemoryMax=80M`).
- **Tuned Self-Hosted PostgreSQL 16**: Uses local NVMe disk with `shared_buffers = 32MB`, `max_connections = 25`, binding strictly to `127.0.0.1`.
- **Caddy v2**: Handles automatic SSL/TLS (Let's Encrypt), HTTP/3, compression, static frontend delivery, and `/api/*` reverse proxying.

---

## 1. DigitalOcean Droplet Provisioning

1. Log into your [DigitalOcean Cloud Console](https://cloud.digitalocean.com/).
2. Click **Create** > **Droplets**.
3. Choose specifications:
   * **Distribution:** Ubuntu 22.04 (LTS) x64 or Debian 12.
   * **Droplet Type:** Basic.
   * **CPU Option:** Regular (1 GB RAM / 1 CPU / 15 GB NVMe SSD / 1 TB Transfer) — **\$6/month**.
   * **Datacenter Region:** Bangalore (`BLR1`) or Singapore (`SGP1`) for lowest latency to India.
   * **Authentication:** SSH Key (strongly recommended).
4. Note your Droplet's Public IPv4 address (e.g. `159.65.x.x`).

---

## 2. DNS Configuration

In your domain registrar (GoDaddy, Cloudflare, Namecheap, etc.):
* **A Record:** `@` points to your Droplet IP (e.g. `159.65.x.x`).
* **A Record:** `www` points to your Droplet IP (e.g. `159.65.x.x`).

*(Ensure Caddy can reach port 80/443 for automatic Let's Encrypt SSL issuance).*

---

## 3. Server Initialization (Run Once on VPS)

Copy the setup script to the VPS and run it as `root`:

```bash
# From your local machine:
scp deploy/setup-vps.sh root@<YOUR_VPS_IP>:/root/setup-vps.sh

# SSH into your VPS:
ssh root@<YOUR_VPS_IP>

# Make executable and run:
chmod +x /root/setup-vps.sh
/root/setup-vps.sh
```

### What `setup-vps.sh` does automatically:
1. Creates a **1 GB Swapfile** on NVMe SSD and sets `vm.swappiness = 10` to protect the 1 GB physical RAM from OOM spikes.
2. Installs **PostgreSQL 16** and applies low-memory configuration (`shared_buffers = 32MB`, `work_mem = 2MB`, `max_connections = 25`).
3. Creates the PostgreSQL database **`healcancer_prod`** and dedicated unprivileged user **`healcancer_app`**.
4. Installs **Caddy v2**.
5. Creates unprivileged system user **`healcancer`** and directory structure (`/opt/healcancer/`).
6. Generates `/opt/healcancer/shared/env` with production `DATABASE_URL` and secure 32-character `JWT_SECRET`.
7. Configures **UFW Firewall** allowing only ports 22 (SSH), 80 (HTTP), and 443 (HTTPS).

---

## 4. Database Schema Setup

Copy migrations and execute `init-db.sh` on the VPS:

```bash
# From your local machine:
scp -r backend/migrations root@<YOUR_VPS_IP>:/opt/healcancer/shared/migrations
scp deploy/init-db.sh root@<YOUR_VPS_IP>:/root/init-db.sh

# On the VPS:
chmod +x /root/init-db.sh
/root/init-db.sh
```

This applies:
* `000001_init_schema.up.sql` (all 16 core clinical & auth tables, indexes, and constraints).
* `000002_contact_inquiry_optional_fields.up.sql` (Quick Care nullable fields for WhatsApp lead generation).

---

## 5. Environment Secrets Configuration

On the VPS, edit the environment file to insert production API keys and Discord Webhook:

```bash
nano /opt/healcancer/shared/env
```

Ensure the following variables are populated:
```env
PORT=8080
ENVIRONMENT=production
DATABASE_URL=postgres://healcancer_app:<GENERATED_PASSWORD>@127.0.0.1:5432/healcancer_prod?sslmode=disable
JWT_SECRET=<32_CHARACTER_GENERATED_SECRET>
DISCORD_WEBHOOK_URL="https://discord.com/api/webhooks/..."
PATIENT_REGISTRATION_PARTNER_SECRET="<YOUR_OPTIONAL_PARTNER_SECRET>"
```
Save and exit (`Ctrl+O`, `Enter`, `Ctrl+X`).

---

## 6. Deploying the Application

From your local machine (or GitHub Actions CI/CD runner), execute the atomic deployment script:

```bash
# Syntax: ./deploy/deploy.sh <user@vps_ip> [domain]
./deploy/deploy.sh root@<YOUR_VPS_IP> healcancersupport.com
```

### What `deploy.sh` does:
1. Compiles the pure Go binary targeting `linux/amd64` with stripped symbols (`-w -s`).
2. Builds the frontend static assets.
3. Uploads binary and static assets to `/opt/healcancer/releases/<TIMESTAMP>/`.
4. Runs additive migrations.
5. Performs an **atomic symlink switch**: `/opt/healcancer/current` -> new release.
6. Restarts `healcancer-api` systemd service and reloads `caddy`.
7. Verifies health endpoint. If unhealthy, automatically rolls back to previous release.
8. Prunes older releases to keep only the 2 most recent on disk, conserving the 15 GB NVMe SSD space.

---

## 7. Emergency Rollback

If any critical issue is discovered post-deployment, trigger the rollback script directly on the VPS:

```bash
/opt/healcancer/bin/rollback.sh
```
Takes less than 5 seconds and requires zero downtime.

---

## 8. Verifying 1 GB VPS Memory & Health

SSH into the VPS and inspect live resource metrics:

```bash
# 1. Inspect physical RAM and swap usage:
free -h -m

# 2. Inspect cgroup memory usage for Go API service:
systemctl status healcancer-api

# 3. Check live cgroup resource hierarchy:
systemd-cgtop

# 4. View real-time service logs:
journalctl -u healcancer-api -f

# 5. Check PostgreSQL memory and connections:
sudo -u postgres psql -d healcancer_prod -c "SELECT count(*) FROM pg_stat_activity;"
```

### Expected Telemetry on 1 GB VPS:
* **Go Backend RSS:** ~35–50 MB (capped at 80 MB by cgroup)
* **PostgreSQL RSS:** ~55–70 MB
* **Caddy RSS:** ~18–25 MB
* **OS & System:** ~140–160 MB
* **Total Used Physical Memory:** **< 320 MB** (leaving >650 MB of headroom!)
* **Node.js processes:** `0` (Zero-Node verification: `pgrep node` returns empty).
