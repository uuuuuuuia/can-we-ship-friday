import { App } from "./script.js";

const engine = App.engine;

export function registerSiteActions(register) {
  register("get_sop_state", {
    title: "Get S&OP hub public order state",
    description:
      "Returns the current rush order summary, disruption status (supplier delay and EU customs alert), and commitment state. Confidential unit cost, margin floor, and client identity remain local.",
    kind: "read",
    parameters: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    handler: async () => {
      return {
        ok: true,
        order: engine.getPublicSummary(),
        committedPlan: engine.committedPlan,
        localPrivateVaultLoaded: true,
      };
    },
  });

  register("evaluate_delivery_options", {
    title: "Evaluate 3-option S&OP financial table",
    description:
      "Evaluates Standard, Full Rush, and Split-Batch Hybrid delivery options against the local gross margin floor and returns What-if deltas vs baseline.",
    kind: "read",
    parameters: {
      type: "object",
      properties: {
        delayDays: {
          type: "number",
          description: "Optional supplier delay in days (0 for baseline, 2 for port delay).",
        },
        customsAlert: {
          type: "boolean",
          description: "Optional EU customs inspection alert flag (HS 8537.10).",
        },
      },
      additionalProperties: false,
    },
    handler: async (args = {}) => {
      const delay = args.delayDays !== undefined ? Number(args.delayDays) : engine.delayDays;
      const customs = args.customsAlert !== undefined ? Boolean(args.customsAlert) : engine.customsAlert;
      const result = engine.evaluateOptions(delay, customs);
      if (App.page) {
        App.page.walkthroughActive = true;
        App.page.render();
      }
      return result;
    },
  });

  register("simulate_disruption", {
    title: "Simulate supplier delay or cross-border customs disruption",
    description:
      "Applies a live supplier delay (+2d) and/or EU customs inspection alert (HS 8537.10) and recalculates all 3 delivery options with What-if deltas.",
    kind: "write",
    parameters: {
      type: "object",
      properties: {
        delayDays: {
          type: "number",
          description: "Number of supplier delay days to simulate (0 to 14).",
        },
        customsAlert: {
          type: "boolean",
          description: "True to trigger EU customs inspection & Green Lane expedite.",
        },
      },
      additionalProperties: false,
    },
    handler: async (args = {}) => {
      const result = engine.simulateDisruption(args);
      if (App.page) {
        App.page.walkthroughActive = true;
        App.page.render();
      }
      return result;
    },
  });

  register("commit_delivery_plan", {
    title: "Commit executive delivery plan",
    description:
      "Irreversibly commits the chosen delivery option (OPT-STANDARD, OPT-FULL-RUSH, or OPT-SPLIT-BATCH) after human confirmation.",
    kind: "irreversible",
    parameters: {
      type: "object",
      properties: {
        optionId: {
          type: "string",
          enum: ["OPT-STANDARD", "OPT-FULL-RUSH", "OPT-SPLIT-BATCH"],
          description: "The delivery option ID to commit.",
        },
        expectedVersion: {
          type: "number",
          description: "The state version returned by evaluate_delivery_options.",
        },
        approvedBy: {
          type: "string",
          description: "Name or role of the human approver.",
        },
      },
      required: ["optionId", "expectedVersion"],
      additionalProperties: false,
    },
    handler: async (args) => {
      const result = engine.commitPlan(args);
      if (App.page) App.page.render();
      return result;
    },
  });
}
