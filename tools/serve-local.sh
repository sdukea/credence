#!/bin/sh
# Serve both sites on two different local origins, as two independent publishers.
#   Harbor State (college): http://127.0.0.1:8090
#   Credence desk (caller): http://localhost:8091
# Different host names keep the runtime's loopback key cookie away from the partner.
set -e
ROOT=$(cd "$(dirname "$0")/.." && pwd)
SERVE="$ROOT/vendor/agentify-website/scripts/serve_site.mjs"
node "$SERVE" "$ROOT/sites/harbor-state" --host 127.0.0.1 --port 8090 &
COLLEGE=$!
trap 'kill $COLLEGE 2>/dev/null' EXIT INT TERM
node "$SERVE" "$ROOT/sites/credence-desk" --port 8091 --open-as localhost
