#!/usr/bin/env bash
# ==============================================================================
# HealCancer Platform - DigitalOcean 1 GB RAM VPS Setup Script
# Target OS: Ubuntu 22.04 LTS / Debian 12
# Strictly follows MIGRATION_PLAN.md (Zero-Node Production, Low-Memory Postgres)
# ==============================================================================

set -euo pipefail

echo "=========================================="
echo " Starting HealCancer VPS Initialization"
echo "=========================================="

if [[ $EUID -ne 0 ]]; then
   echo "Error: This script must be run as root." >&2
   exit 1
fi

# 1. Update and install base packages
echo "--> [1/9] Updating system packages..."
apt-get update -y
DEBIAN_FRONTEND=noninteractive apt-get upgrade -y
DEBIAN_FRONTEND=noninteractive apt-get install -y \
    curl gnupg2 lsb-release ca-certificates ufw rsync htop git unzip

# 2. Configure 1GB Swap and Swappiness (Protects 1GB VPS from OOM spikes)
echo "--> [2/9] Configuring Swap and memory sysctl..."
if [[ ! -f /swapfile ]]; then
    fallocate -l 1G /swapfile || dd if=/dev/zero of=/swapfile bs=1M count=1024
    chmod 600 /swapfile
    mkswap /swapfile
    swapon /swapfile
    echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi

# Apply low-swappiness & cache pressure
sysctl vm.swappiness=10
sysctl vm.vfs_cache_pressure=50
cat << 'EOF' > /etc/sysctl.d/99-healcancer-memory.conf
vm.swappiness=10
vm.vfs_cache_pressure=50
EOF

# 3. Install PostgreSQL 16 from official PGDG repository
echo "--> [3/9] Installing PostgreSQL 16..."
sh -c 'echo "deb http://apt.postgresql.org/pub/repos/apt $(lsb_release -cs)-pgdg main" > /etc/apt/sources.list.d/pgdg.list'
curl -fsSL https://www.postgresql.org/media/keys/ACCC4CF8.asc | gpg --dearmor -o /etc/apt/trusted.gpg.d/postgresql.gpg
apt-get update -y
DEBIAN_FRONTEND=noninteractive apt-get install -y postgresql-16 postgresql-client-16

# 4. Apply PostgreSQL Low-Memory Tuning (MIGRATION_PLAN Section 05)
echo "--> [4/9] Tuning PostgreSQL 16 for 1 GB RAM VPS..."
PG_CONF_DIR="/etc/postgresql/16/main"
if [[ ! -d "$PG_CONF_DIR" ]]; then
    # Fallback auto-detection if version directory differs
    PG_CONF_DIR=$(dirname "$(find /etc/postgresql/ -name "postgresql.conf" | head -n 1)")
fi

cat << 'EOF' > "$PG_CONF_DIR/conf.d/99-low-memory.conf"
# HealCancer Low-Memory Tuning for 1 GB RAM VPS
listen_addresses = '127.0.0.1'
shared_buffers = 32MB
work_mem = 2MB
maintenance_work_mem = 16MB
effective_cache_size = 128MB
wal_buffers = 2MB
max_connections = 25
checkpoint_completion_target = 0.9
default_statistics_target = 50
random_page_cost = 1.1
log_min_duration_statement = 250
wal_keep_size = 256MB
max_wal_size = 1GB
EOF

systemctl restart postgresql
systemctl enable postgresql

# 5. Create PostgreSQL Database and Low-Privilege User
echo "--> [5/9] Creating PostgreSQL database and user..."
DB_PASS=$(openssl rand -hex 16)
DB_USER="healcancer_app"
DB_NAME="healcancer_prod"

sudo -u postgres psql -c "DO \$\$ BEGIN
    IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = '${DB_USER}') THEN
        CREATE USER ${DB_USER} WITH ENCRYPTED PASSWORD '${DB_PASS}';
    END IF;
END \$\$;"

sudo -u postgres psql -c "SELECT 1 FROM pg_database WHERE datname = '${DB_NAME}'" | grep -q 1 || \
sudo -u postgres psql -c "CREATE DATABASE ${DB_NAME} OWNER ${DB_USER};"

sudo -u postgres psql -d "${DB_NAME}" -c "GRANT ALL PRIVILEGES ON SCHEMA public TO ${DB_USER};"
sudo -u postgres psql -d "${DB_NAME}" -c "ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO ${DB_USER};"
sudo -u postgres psql -d "${DB_NAME}" -c "ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO ${DB_USER};"

# 6. Install Caddy v2
echo "--> [6/9] Installing Caddy v2..."
DEBIAN_FRONTEND=noninteractive apt-get install -y debian-keyring debian-archive-keyring apt-transport-https
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | tee /etc/apt/sources.list.d/caddy-stable.list
apt-get update -y
DEBIAN_FRONTEND=noninteractive apt-get install -y caddy

# 7. Create unprivileged healcancer system user & directory structure
echo "--> [7/9] Setting up /opt/healcancer filesystem hierarchy..."
id -u healcancer &>/dev/null || useradd --system --no-create-home --shell /bin/false healcancer

mkdir -p /opt/healcancer/releases
mkdir -p /opt/healcancer/shared/logs
mkdir -p /opt/healcancer/shared/migrations
mkdir -p /opt/healcancer/bin

# Set permissions
chown -R healcancer:healcancer /opt/healcancer/releases
chown -R healcancer:healcancer /opt/healcancer/shared/logs
chmod 750 /opt/healcancer/shared/logs

# Write production environment template
ENV_FILE="/opt/healcancer/shared/env"
JWT_SECRET=$(openssl rand -hex 32)

if [[ ! -f "$ENV_FILE" ]]; then
cat << EOF > "$ENV_FILE"
PORT=8080
ENVIRONMENT=production
DATABASE_URL=postgres://${DB_USER}:${DB_PASS}@127.0.0.1:5432/${DB_NAME}?sslmode=disable
JWT_SECRET=${JWT_SECRET}
DISCORD_WEBHOOK_URL=
PATIENT_REGISTRATION_PARTNER_SECRET=
EOF
chmod 640 "$ENV_FILE"
chown root:healcancer "$ENV_FILE"
echo "Generated $ENV_FILE"
fi

# 8. Configure UFW Firewall
echo "--> [8/9] Configuring firewall rules (SSH, HTTP, HTTPS)..."
ufw --force reset
ufw default deny incoming
ufw default allow outgoing
ufw allow 22/tcp comment 'SSH'
ufw allow 80/tcp comment 'Caddy HTTP'
ufw allow 443/tcp comment 'Caddy HTTPS'
ufw --force enable

echo "========================================================"
echo " HealCancer VPS Setup Complete!"
echo "========================================================"
echo "Database: ${DB_NAME}"
echo "DB User : ${DB_USER}"
echo "DB Pass : ${DB_PASS}"
echo "DB URL  : postgres://${DB_USER}:${DB_PASS}@127.0.0.1:5432/${DB_NAME}?sslmode=disable"
echo "Env File: /opt/healcancer/shared/env"
echo "========================================================"
echo "Save the above DB URL securely!"
