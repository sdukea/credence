// The desk's transcript handling: parsing, and that agents never see personal data.
import { test } from "node:test";
import assert from "node:assert/strict";
import { Transcript } from "../sites/credence-desk/js/transcript.js";

test("the sample transcript parses into 12 courses with grades kept locally", () => {
  assert.equal(Transcript.load(Transcript.SAMPLE), 12);
  assert.equal(Transcript.state.student, "Jordan Rivera");
  assert.equal(Transcript.state.studentId, "N00482913");
  assert.equal(Transcript.state.courses[0].grade, "A");
});

test("the agent view has codes, titles and credits only", () => {
  Transcript.load(Transcript.SAMPLE);
  const view = Transcript.coursesForAgents();
  assert.equal(view.ok, true);
  assert.equal(view.course_codes.length, 12);
  assert.equal(view.total_credits, 37);
  for (const c of view.courses) {
    assert.deepEqual(Object.keys(c).sort(), ["code", "credits", "title"]);
  }
});

test("no name, student ID or grade appears anywhere in the agent view", () => {
  Transcript.load(Transcript.SAMPLE);
  const blob = JSON.stringify(Transcript.coursesForAgents());
  for (const secret of ["Jordan", "Rivera", "N00482913"]) {
    assert.ok(!blob.includes(secret), `${secret} leaked`);
  }
  assert.ok(!/"grade"/.test(blob), "a grade field leaked");
  assert.ok(!/\b[A-F][+-]?\b"/.test(blob.replace(/"code":"[^"]*"/g, "")), "a grade value leaked");
});

test("secrets() lists what an egress check must block", () => {
  Transcript.load(Transcript.SAMPLE);
  assert.deepEqual(Transcript.secrets(), ["Jordan Rivera", "N00482913"]);
});

test("lines that are not course rows are ignored", () => {
  assert.equal(Transcript.load("Fall 2025\nGPA 3.4\nNCC CS 101 Intro to Programming 3 A\n"), 1);
});

test("no transcript gives a refusal the model can relay", () => {
  Transcript.load("");
  const view = Transcript.coursesForAgents();
  assert.equal(view.ok, false);
  assert.match(view.reason, /No transcript/);
});
