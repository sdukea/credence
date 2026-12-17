// Harbor State University transfer-credit rules (fictional demo data).
// The page, the page's actions and the bridge's shared reads all use this module, so the
// answer is computed by the college's own code, never by the model.

/**
 * Harbor State's published equivalency table and program requirements for one catalogue
 * year. Everything here is public catalogue information.
 */
export class CreditRules {
  static COLLEGE = "Harbor State University (fictional)";
  static CATALOG_YEAR = "2026-27";
  static CATALOG_PAGE = new URL("../index.html#equivalencies", import.meta.url).href;

  /**
   * Equivalencies for courses from Northfield Community College (sending institution).
   * status: "equivalent" (maps to a named course), "elective" (accepted as free elective),
   * "not_accepted", or "review" (needs department review).
   */
  static EQUIVALENCIES = {
    "NCC CS 101": { status: "equivalent", maps_to: "HSU CSC 110", credits: 3 },
    "NCC CS 102": { status: "equivalent", maps_to: "HSU CSC 120", credits: 3 },
    "NCC CS 210": { status: "equivalent", maps_to: "HSU CSC 220", credits: 3 },
    "NCC CS 230": { status: "review", maps_to: "HSU CSC 240 (pending department review)", credits: 3 },
    "NCC MATH 151": { status: "equivalent", maps_to: "HSU MAT 161", credits: 4 },
    "NCC MATH 152": { status: "equivalent", maps_to: "HSU MAT 162", credits: 4 },
    "NCC MATH 120": { status: "elective", maps_to: "HSU MAT 1XX (elective)", credits: 3 },
    "NCC ENG 101": { status: "equivalent", maps_to: "HSU WRT 101", credits: 3 },
    "NCC ENG 102": { status: "equivalent", maps_to: "HSU WRT 102", credits: 3 },
    "NCC PHYS 201": { status: "equivalent", maps_to: "HSU PHY 211", credits: 4 },
    "NCC HIST 110": { status: "elective", maps_to: "HSU HIS 1XX (elective)", credits: 3 },
    "NCC PE 100": { status: "not_accepted", maps_to: "", credits: 1 },
  };

  /**
   * Requirements of the Computer Science BS, by Harbor State course code.
   */
  static PROGRAMS = {
    computer_science: {
      name: "Computer Science BS",
      credits_to_graduate: 120,
      required: ["HSU CSC 110", "HSU CSC 120", "HSU CSC 220", "HSU CSC 240", "HSU MAT 161", "HSU MAT 162", "HSU WRT 101", "HSU PHY 211"],
      general_education: ["HSU WRT 102", "HSU HIS 1XX (elective)"],
    },
  };

  /**
   * Evaluate a list of course codes against the table, for one program.
   *
   * :param courseCodes: Sending-institution course codes, such as "NCC CS 101".
   * :param program: A key of PROGRAMS.
   * :return: Per-course outcomes and totals, or {ok: false, reason}.
   */
  static evaluate(courseCodes, program = "computer_science") {
    const plan = CreditRules.PROGRAMS[program];
    if (!plan) {
      return { ok: false, reason: `Unknown program "${program}". Known: ${Object.keys(CreditRules.PROGRAMS).join(", ")}.` };
    }
    if (!Array.isArray(courseCodes) || courseCodes.length === 0) {
      return { ok: false, reason: "Give at least one course code, such as \"NCC CS 101\"." };
    }
    const counted = new Set([...plan.required, ...plan.general_education]);
    const courses = courseCodes.map((raw) => {
      const code = String(raw).trim().toUpperCase().replace(/\s+/g, " ");
      const rule = CreditRules.EQUIVALENCIES[code];
      if (!rule) {
        return { course: code, status: "no_rule", maps_to: "", credits_accepted: 0, applies_to_program: false };
      }
      const accepted = rule.status === "equivalent" || rule.status === "elective" ? rule.credits : 0;
      return {
        course: code,
        status: rule.status,
        maps_to: rule.maps_to,
        credits_accepted: accepted,
        applies_to_program: accepted > 0 && counted.has(rule.maps_to),
      };
    });
    const accepted = courses.reduce((sum, c) => sum + c.credits_accepted, 0);
    const applying = courses.filter((c) => c.applies_to_program).reduce((sum, c) => sum + c.credits_accepted, 0);
    const met = new Set(courses.filter((c) => c.applies_to_program).map((c) => c.maps_to));
    return {
      ok: true,
      college: CreditRules.COLLEGE,
      catalog_year: CreditRules.CATALOG_YEAR,
      program: plan.name,
      courses,
      totals: {
        credits_accepted: accepted,
        credits_applying_to_program: applying,
        credits_remaining_to_graduate: Math.max(0, plan.credits_to_graduate - accepted),
        required_courses_still_needed: plan.required.filter((r) => !met.has(r)),
        needs_department_review: courses.filter((c) => c.status === "review").map((c) => c.course),
      },
      source: CreditRules.CATALOG_PAGE,
      note: "Unofficial estimate from the published table. Only an official evaluation is binding.",
    };
  }
}
