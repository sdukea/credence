// Harbor State's page actions. The same check runs on the page and, through the bridge,
// for other agent sites.
import { CreditRules } from "./js/credit-rules.js";

class SiteActions {
  static registerActions(actions) {
    actions.register({
      name: "check_courses",
      description: "Check course codes from another college against Harbor State's published transfer equivalency table for one program. Returns per-course outcomes and credit totals with the catalogue link. Changes nothing.",
      effect: "read",
      inputSchema: {
        type: "object",
        properties: {
          course_codes: { type: "array", items: { type: "string" }, description: "Course codes such as \"NCC CS 101\"." },
          program: { type: "string", enum: ["computer_science"], description: "The intended program." },
        },
        required: ["course_codes", "program"],
        additionalProperties: false,
      },
      execute: (args) => CreditRules.evaluate(args.course_codes, args.program),
    });
  }
}

export const registerActions = SiteActions.registerActions;
