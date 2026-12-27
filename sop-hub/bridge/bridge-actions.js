import { sopEngine } from "../js/sop-engine.js";

// Only the sanitized public order summary is exposed over the cross-origin bridge.
// Confidential unit costs, margin floor, and client identity are NEVER exposed.
export const callerOrigins = ["*"];

export function registerBridgeActions(register) {
  register("get_sop_state", {
    title: "Read sanitized public S&OP order summary",
    description: "Returns only non-confidential order status (SKU, quantity, target ship date). Strips all private financial data.",
    kind: "read",
    parameters: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    handler: async () => {
      return {
        ok: true,
        order: sopEngine.getPublicSummary(),
      };
    },
  });
}
