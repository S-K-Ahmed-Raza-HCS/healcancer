#!/usr/bin/env bash
# ==============================================================================
# HealCancer Platform - Emergency Rollback Script
# Points /opt/healcancer/current back to previous release and restarts services.
# ==============================================================================

set -euo pipefail

RELEASES_DIR="/opt/healcancer/releases"
CURRENT_LINK="/opt/healcancer/current"

# Find current and previous release targets
ALL_RELEASES=($(ls -1dt "${RELEASES_DIR}"/*/ 2>/dev/null || true))

if [[ ${#ALL_RELEASES[@]} -lt 2 ]]; then
    echo "Error: Cannot rollback. Fewer than 2 releases found in ${RELEASES_DIR}." >&2
    exit 1
fi

CURRENT_TARGET=$(readlink -f "${CURRENT_LINK}" || true)
PREVIOUS_RELEASE=""

for rel in "${ALL_RELEASES[@]}"; do
    rel_clean="${rel%/}"
    if [[ "$rel_clean" != "$CURRENT_TARGET" ]]; then
        PREVIOUS_RELEASE="$rel_clean"
        break
    fi
done

if [[ -z "$PREVIOUS_RELEASE" || ! -d "$PREVIOUS_RELEASE" ]]; then
    echo "Error: Could not locate a valid previous release." >&2
    exit 1
fi

echo "--> Rolling back from ${CURRENT_TARGET} to ${PREVIOUS_RELEASE}..."
ln -sfn "${PREVIOUS_RELEASE}" "${CURRENT_LINK}"

echo "--> Restarting services..."
systemctl restart healcancer-api
systemctl reload caddy

echo "✅ Rollback complete. Active release: ${PREVIOUS_RELEASE}"
