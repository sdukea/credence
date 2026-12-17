#!/bin/sh
# Copy the vendored runtime into every site, replacing the site's copy.
set -e
ROOT=$(cd "$(dirname "$0")/.." && pwd)
for site in "$ROOT"/sites/*/; do
  rm -rf "${site}runtime"
  cp -R "$ROOT/vendor/agentify-website/runtime" "${site}runtime"
  echo "synced ${site}runtime"
done
