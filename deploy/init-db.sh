#!/usr/bin/env bash
# ==============================================================================
# Apply PostgreSQL Migrations to local healcancer_prod database
# ==============================================================================

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
MIGRATIONS_DIR="${SCRIPT_DIR}/../backend/migrations"

# If running on VPS where migrations are located under /opt/healcancer/
if [[ ! -d "$MIGRATIONS_DIR" ]]; then
    MIGRATIONS_DIR="/opt/healcancer/shared/migrations"
fi

DB_NAME="healcancer_prod"
DB_USER="healcancer_app"

echo "Applying migrations to ${DB_NAME}..."

for sql_file in "${MIGRATIONS_DIR}"/*.up.sql; do
    if [[ -f "$sql_file" ]]; then
        echo "--> Executing $(basename "$sql_file")..."
        sudo -u postgres psql -d "${DB_NAME}" -f "$sql_file"
    fi
done

echo "✅ All database migrations applied successfully."
