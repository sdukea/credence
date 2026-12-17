#!/bin/sh
# Build every site's network with the official build script.
# Usage: sh tools/build-all.sh [--check]
set -e
ROOT=$(cd "$(dirname "$0")/.." && pwd)
BUILD="$ROOT/vendor/agentify-website/scripts/build_network.mjs"

build() {
  site="$ROOT/sites/$1"
  echo "== $1 ($2)"
  node "$BUILD" "$site/$2.hocon" --manifest "$site/agent-manifest.json" $3
}

build harbor-state harbor_state_credit "$1"
build credence-desk credence_desk "$1"
