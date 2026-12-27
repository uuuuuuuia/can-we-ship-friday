#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
SERVE_SCRIPT="$ROOT_DIR/_official_ref/skills/agentify-website/scripts/serve_site.mjs"
NODE_BIN="$(command -v node || echo /usr/local/bin/node)"

echo "Starting Can We Ship Friday? — 4-Site Open Agentic Web Local Demo..."
echo "  1) S&OP Decision Hub       -> port 8080 (127.0.0.1)"
echo "  2) Apex Factory Peer       -> port 8081 (localhost)"
echo "  3) Meridian Supplier Peer  -> port 8082 ([::1])"
echo "  4) SwiftRoute Customs Peer -> port 8083 (127.0.0.1)"
echo ""
echo "Press Ctrl+C to stop all 4 servers."

cleanup() {
  kill 0 2>/dev/null || true
}
trap cleanup EXIT INT TERM

"$NODE_BIN" "$SERVE_SCRIPT" "$ROOT_DIR/sop-hub" --port 8080 --open-as 127.0.0.1 &
"$NODE_BIN" "$SERVE_SCRIPT" "$ROOT_DIR/factory-peer" --port 8081 --open-as localhost &
"$NODE_BIN" "$SERVE_SCRIPT" "$ROOT_DIR/supplier-peer" --host ::1 --port 8082 &
"$NODE_BIN" "$SERVE_SCRIPT" "$ROOT_DIR/logistics-peer" --port 8083 --open-as 127.0.0.1 &

wait
