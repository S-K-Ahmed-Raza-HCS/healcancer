#!/usr/bin/env bash
# ==============================================================================
# HealCancer Platform - Atomic Production Deploy Script
# Usage: ./deploy/deploy.sh user@vps_ip [domain]
# ==============================================================================

set -euo pipefail

VPS_TARGET="${1:-}"
DOMAIN="${2:-healcancersupport.com}"

if [[ -z "$VPS_TARGET" ]]; then
    echo "Usage: $0 user@vps_ip [domain]"
    echo "Example: $0 root@159.65.1.200 healcancersupport.com"
    exit 1
fi

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
RELEASE_TAG=$(date +%Y%m%d%H%M%S)

echo "=========================================="
echo " Starting Deploy to ${VPS_TARGET}"
echo " Release Tag: ${RELEASE_TAG}"
echo "=========================================="

# 1. Build Go binary for Linux amd64
echo "--> [1/6] Building Go backend for linux/amd64..."
cd "${ROOT_DIR}/backend"
mkdir -p "${ROOT_DIR}/dist/bin"
GOOS=linux GOARCH=amd64 CGO_ENABLED=0 go build -trimpath -ldflags="-w -s" -o "${ROOT_DIR}/dist/bin/server" ./cmd/api

# 2. Build Frontend
echo "--> [2/6] Building frontend assets..."
cd "${ROOT_DIR}"
npm run build

# 3. Create Release Directory on VPS
echo "--> [3/6] Creating release directory on VPS..."
ssh "$VPS_TARGET" "mkdir -p /opt/healcancer/releases/${RELEASE_TAG}/bin /opt/healcancer/releases/${RELEASE_TAG}/public_html /opt/healcancer/releases/${RELEASE_TAG}/portal_html /opt/healcancer/releases/${RELEASE_TAG}/migrations"

# 4. Transfer Artifacts
echo "--> [4/6] Transferring binaries and assets to VPS..."
rsync -avz "${ROOT_DIR}/dist/bin/server" "${VPS_TARGET}:/opt/healcancer/releases/${RELEASE_TAG}/bin/server"
rsync -avz "${ROOT_DIR}/backend/migrations/" "${VPS_TARGET}:/opt/healcancer/releases/${RELEASE_TAG}/migrations/"

# Synchronize frontend static assets to both public_html and portal_html document roots
if [[ -d "${ROOT_DIR}/out" ]]; then
    rsync -avz "${ROOT_DIR}/out/" "${VPS_TARGET}:/opt/healcancer/releases/${RELEASE_TAG}/public_html/"
    rsync -avz "${ROOT_DIR}/out/" "${VPS_TARGET}:/opt/healcancer/releases/${RELEASE_TAG}/portal_html/"
elif [[ -d "${ROOT_DIR}/.next/standalone/public" ]]; then
    rsync -avz "${ROOT_DIR}/public/" "${VPS_TARGET}:/opt/healcancer/releases/${RELEASE_TAG}/public_html/"
    rsync -avz "${ROOT_DIR}/.next/static/" "${VPS_TARGET}:/opt/healcancer/releases/${RELEASE_TAG}/public_html/_next/static/"
    rsync -avz "${ROOT_DIR}/public/" "${VPS_TARGET}:/opt/healcancer/releases/${RELEASE_TAG}/portal_html/"
    rsync -avz "${ROOT_DIR}/.next/static/" "${VPS_TARGET}:/opt/healcancer/releases/${RELEASE_TAG}/portal_html/_next/static/"
else
    # Sync public static assets
    rsync -avz "${ROOT_DIR}/public/" "${VPS_TARGET}:/opt/healcancer/releases/${RELEASE_TAG}/public_html/"
    rsync -avz "${ROOT_DIR}/public/" "${VPS_TARGET}:/opt/healcancer/releases/${RELEASE_TAG}/portal_html/"
fi

# Transfer rollback script and migrations to shared
rsync -avz "${ROOT_DIR}/deploy/rollback.sh" "${VPS_TARGET}:/opt/healcancer/bin/rollback.sh"
rsync -avz "${ROOT_DIR}/deploy/Caddyfile" "${VPS_TARGET}:/etc/caddy/Caddyfile"
rsync -avz "${ROOT_DIR}/deploy/healcancer-api.service" "${VPS_TARGET}:/etc/systemd/system/healcancer-api.service"

# 5. Remote Execution: Apply Migrations & Atomic Symlink Switch
echo "--> [5/6] Applying migrations and switching symlink..."
ssh "$VPS_TARGET" bash -s << REMOTE_EOF
set -euo pipefail

# Ensure permissions
chmod +x /opt/healcancer/releases/${RELEASE_TAG}/bin/server
chmod +x /opt/healcancer/bin/rollback.sh
chown -R healcancer:healcancer /opt/healcancer/releases/${RELEASE_TAG}

# Apply any pending migrations
for sql in /opt/healcancer/releases/${RELEASE_TAG}/migrations/*.up.sql; do
    if [[ -f "\$sql" ]]; then
        echo "Executing \$(basename "\$sql")..."
        sudo -u postgres psql -d healcancer_prod -f "\$sql" || true
    fi
done

# Atomic symlink switch
ln -sfn /opt/healcancer/releases/${RELEASE_TAG} /opt/healcancer/current

# Reload systemd and restart services
systemctl daemon-reload
systemctl restart healcancer-api
systemctl reload caddy

# Verify health
sleep 2
if ! curl -sf http://127.0.0.1:8080/api/v1/health >/dev/null && ! curl -sf http://127.0.0.1:8080/api/health >/dev/null; then
    echo "⚠️ Health check failed! Initiating automatic rollback..."
    /opt/healcancer/bin/rollback.sh
    exit 1
fi

echo "✅ Health check passed."

# Prune older releases (Keep only the 2 most recent releases to conserve 15GB SSD)
cd /opt/healcancer/releases
ls -1dt */ | tail -n +3 | xargs rm -rf 2>/dev/null || true
REMOTE_EOF

echo "=========================================="
echo " 🎉 Deployment of ${RELEASE_TAG} Successful!"
echo "=========================================="
