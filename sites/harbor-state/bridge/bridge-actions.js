// The reads Harbor State shares with other agent sites through its action bridge.
// They return only public catalogue information, so every site may call them ("*").
import { CreditRules } from "../js/credit-rules.js";

class BridgeActions {
  static EVERY_SITE = ["*"];

  static registerActions(actions) {
    actions.register(BridgeActions.checkCoursesAction());
  }

  static checkCoursesAction() {
    return {
      name: "check_courses",
      description: "Check course codes from another college against Harbor State's published transfer equivalency table for one program. Returns, per course, whether it is equivalent, an elective, not accepted, needs department review or has no rule, and totals of credits accepted and credits that apply to the program, with the catalogue link. Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        properties: {
          course_codes: {
            type: "array",
            items: { type: "string" },
            description: "Course codes exactly as on the transcript, such as \"NCC CS 101\".",
          },
          program: {
            type: "string",
            enum: ["computer_science"],
            description: "The intended program.",
          },
        },
        required: ["course_codes", "program"],
        additionalProperties: false,
      },
      execute: (args) => CreditRules.evaluate(args.course_codes, args.program),
    };
  }
}

export const registerActions = BridgeActions.registerActions;
