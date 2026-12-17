// The student's transcript, kept in this tab only.
// Privacy by construction: the model never receives the name, student ID or grades. The
// only read the model gets (coursesForAgents) returns course codes, titles and credits.

export class Transcript {
  static SAMPLE = `Northfield Community College — Unofficial Transcript
Student: Jordan Rivera    Student ID: N00482913
Fall 2025
NCC CS 101   Intro to Programming         3   A
NCC MATH 151 Calculus I                   4   B+
NCC ENG 101  College Writing I            3   A-
NCC PE 100   Fitness for Life             1   A
Spring 2026
NCC CS 102   Data Structures              3   B
NCC MATH 152 Calculus II                  4   C+
NCC ENG 102  College Writing II           3   B+
NCC HIST 110 World History                3   A
Fall 2026
NCC CS 210   Computer Organization        3   B-
NCC CS 230   Intro to Databases           3   A
NCC PHYS 201 Physics I                    4   B
NCC ART 105  Digital Photography          3   A`;

  /** Parsed state: {student, courses: [{code, title, credits, grade}]}. Never sent anywhere. */
  static state = { student: "", studentId: "", courses: [] };

  /**
   * Parse transcript text with a fixed pattern. Lines that do not match are ignored.
   *
   * :param text: Pasted transcript text.
   * :return: The number of courses found.
   */
  static load(text) {
    const courses = [];
    const line = /^\s*([A-Z]{2,5}\s+[A-Z]{2,5}\s+\d{3}[A-Z]?)\s+(.+?)\s+(\d(?:\.\d)?)\s+([A-F][+-]?|P|W)\s*$/;
    for (const raw of String(text).split(/\r?\n/)) {
      const m = raw.match(line);
      if (m) {
        courses.push({ code: m[1].replace(/\s+/g, " "), title: m[2].trim(), credits: Number(m[3]), grade: m[4] });
      }
    }
    const student = (String(text).match(/Student:\s*([^\n]+?)\s{2,}/) || [])[1] || "";
    const studentId = (String(text).match(/Student ID:\s*(\S+)/) || [])[1] || "";
    Transcript.state = { student, studentId, courses };
    return courses.length;
  }

  /**
   * What agents may see: codes, titles and credits only. No name, ID or grades.
   */
  static coursesForAgents() {
    if (Transcript.state.courses.length === 0) {
      return { ok: false, reason: "No transcript is loaded yet. Ask the student to paste one or click Use sample transcript." };
    }
    return {
      ok: true,
      sending_college: "Northfield Community College",
      course_codes: Transcript.state.courses.map((c) => c.code),
      courses: Transcript.state.courses.map(({ code, title, credits }) => ({ code, title, credits })),
      total_credits: Transcript.state.courses.reduce((s, c) => s + c.credits, 0),
      privacy: "Name, student ID and grades stay in the student's browser and are not available to agents.",
    };
  }

  /** Strings that must never appear in anything sent to a partner (egress check). */
  static secrets() {
    const s = Transcript.state;
    return [s.student, s.studentId].filter(Boolean);
  }
}
