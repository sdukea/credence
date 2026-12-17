// Published network files are up to date and keep the privacy and linking rules.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => JSON.parse(readFileSync(path.join(ROOT, p), "utf8"));

test("build_network --check passes for every site", () => {
  const out = execFileSync("sh", [path.join(ROOT, "tools/build-all.sh"), "--check"], { encoding: "utf8" });
  assert.doesNotMatch(out, /ERROR/);
  assert.equal((out.match(/OK: these files are up to date/g) || []).length, 2);
});

test("the desk calls only the college it lists in allowed_peers", () => {
  const manifest = read("sites/credence-desk/agent-manifest.json");
  const network = read("sites/credence-desk/credence_desk.network.json");
  const peers = network.tools.flatMap((a) => a.tools || []).filter((t) => typeof t === "string" && t.startsWith("http"));
  assert.ok(peers.length > 0);
  for (const url of peers) {
    assert.ok(manifest.allowed_peers.includes(new URL(url).origin), `${url} not in allowed_peers`);
  }
  assert.equal(manifest.peer_policy.mode, "closed");
});

test("no network forwards private context to a partner", () => {
  for (const p of ["sites/credence-desk/credence_desk.network.json", "sites/harbor-state/harbor_state_credit.network.json"]) {
    const text = readFileSync(path.join(ROOT, p), "utf8");
    assert.doesNotMatch(text, /to_downstream/, `${p} forwards sly_data`);
  }
});

test("the college shares only reads through its bridge", async () => {
  const registered = [];
  const mod = await import("../sites/harbor-state/bridge/bridge-actions.js");
  mod.registerActions({ register: (d) => registered.push(d) });
  assert.ok(registered.length > 0);
  for (const d of registered) {
    assert.equal(d.effect, "read", `${d.name} is not a read`);
    assert.equal(d.availability, "bridge");
  }
});

test("no API key or token appears in published agent files", () => {
  for (const p of [
    "sites/credence-desk/agent-manifest.json",
    "sites/credence-desk/credence_desk.network.json",
    "sites/harbor-state/agent-manifest.json",
    "sites/harbor-state/harbor_state_credit.network.json",
  ]) {
    assert.doesNotMatch(readFileSync(path.join(ROOT, p), "utf8"), /sk-[A-Za-z0-9-]{10,}|Bearer /);
  }
});
