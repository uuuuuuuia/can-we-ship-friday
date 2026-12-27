import { logisticsService } from "../js/logistics-data.js";

export const callerOrigins = ["*"];

export function registerBridgeActions(register) {
  register("get_logistics_state", {
    title: "Read public freight lanes and cutoffs",
    description: "Returns freight modes, cutoffs, and customs compliance advisories.",
    kind: "read",
    parameters: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    handler: async () => logisticsService.getState(),
  });

  register("check_freight_and_customs", {
    title: "Check freight quote and customs risk across origins",
    description: "Quotes freight surcharges, cutoffs, and customs pre-clearance options for partner S&OP agents.",
    kind: "read",
    parameters: {
      type: "object",
      properties: {
        sku: { type: "string", description: "Product SKU." },
        quantity: { type: "number", description: "Shipment quantity." },
        customsAlert: { type: "boolean", description: "Whether to model a customs inspection alert." },
      },
      required: ["sku", "quantity"],
      additionalProperties: false,
    },
    handler: async (args) => logisticsService.checkFreightAndCustoms(args),
  });
}
