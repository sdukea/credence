// Credence desk actions. The model gets course codes only, never the name, ID or grades.
import { Transcript } from "./js/transcript.js";

class SiteActions {
  static registerActions(actions) {
    actions.register({
      name: "get_transcript_courses",
      description: "Read the course codes, titles and credits of the transcript the student loaded in this tab. Never returns the student's name, ID or grades. Changes nothing. Call it before asking any college.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => Transcript.coursesForAgents(),
    });
  }
}

export const registerActions = SiteActions.registerActions;
