// Each site serves its own runtime; every copy must match the vendored one byte for byte.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const VENDOR = path.join(ROOT, "vendor/agentify-website/runtime");

function files(dir, base = dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    return statSync(full).isDirectory() ? files(full, base) : [path.relative(base, full)];
  }).sort();
}

for (const site of readdirSync(path.join(ROOT, "sites"))) {
  test(`${site} runtime matches the vendored runtime`, () => {
    const copy = path.join(ROOT, "sites", site, "runtime");
    assert.deepEqual(files(copy), files(VENDOR));
    for (const f of files(VENDOR)) {
      assert.ok(readFileSync(path.join(copy, f)).equals(readFileSync(path.join(VENDOR, f))), `${site}/runtime/${f} differs`);
    }
  });
}
