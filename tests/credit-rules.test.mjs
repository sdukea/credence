// Harbor State's deterministic transfer-credit logic.
import { test } from "node:test";
import assert from "node:assert/strict";
import { CreditRules } from "../sites/harbor-state/js/credit-rules.js";

test("equivalent courses are accepted and apply to the program", () => {
  const r = CreditRules.evaluate(["NCC CS 101", "NCC MATH 151"], "computer_science");
  assert.equal(r.ok, true);
  assert.equal(r.totals.credits_accepted, 7);
  assert.equal(r.totals.credits_applying_to_program, 7);
  assert.deepEqual(r.courses.map((c) => c.status), ["equivalent", "equivalent"]);
});

test("a not-accepted course earns no credit", () => {
  const r = CreditRules.evaluate(["NCC PE 100"]);
  assert.equal(r.courses[0].status, "not_accepted");
  assert.equal(r.totals.credits_accepted, 0);
});

test("an elective is accepted but only applies when the program counts it", () => {
  const r = CreditRules.evaluate(["NCC MATH 120", "NCC HIST 110"]);
  assert.equal(r.totals.credits_accepted, 6);
  // MATH 120 maps to a math elective the CS plan does not count; HIST 110 fills gen ed.
  assert.equal(r.totals.credits_applying_to_program, 3);
});

test("a course under department review is flagged and earns no credit yet", () => {
  const r = CreditRules.evaluate(["NCC CS 230"]);
  assert.equal(r.courses[0].status, "review");
  assert.deepEqual(r.totals.needs_department_review, ["NCC CS 230"]);
  assert.equal(r.totals.credits_accepted, 0);
});

test("a course with no published rule is reported as no_rule, never guessed", () => {
  const r = CreditRules.evaluate(["NCC ART 105"]);
  assert.equal(r.courses[0].status, "no_rule");
  assert.equal(r.courses[0].credits_accepted, 0);
});

test("course codes are normalised for case and spacing", () => {
  const r = CreditRules.evaluate(["  ncc   cs  101 "]);
  assert.equal(r.courses[0].course, "NCC CS 101");
  assert.equal(r.courses[0].status, "equivalent");
});

test("required courses still needed are listed", () => {
  const r = CreditRules.evaluate(["NCC CS 101", "NCC CS 102"]);
  assert.ok(r.totals.required_courses_still_needed.includes("HSU CSC 220"));
  assert.ok(!r.totals.required_courses_still_needed.includes("HSU CSC 110"));
});

test("bad input is refused without throwing", () => {
  assert.equal(CreditRules.evaluate([], "computer_science").ok, false);
  assert.equal(CreditRules.evaluate(["NCC CS 101"], "astrology").ok, false);
});

test("every result names its source and says it is unofficial", () => {
  const r = CreditRules.evaluate(["NCC CS 101"]);
  assert.match(r.source, /index\.html#equivalencies$/);
  assert.match(r.note, /Unofficial/);
  assert.equal(r.catalog_year, "2026-27");
});
