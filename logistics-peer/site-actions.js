import { App } from "./script.js";

const service = App.service;

export function registerSiteActions(register) {
  register("get_logistics_state", {
    title: "Get freight lanes, cutoffs, and customs status",
    description:
      "Returns available freight modes, cutoff times, surcharges, and EU cross-border customs status at SwiftRoute Freight & Customs.",
    kind: "read",
    parameters: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    handler: async () => service.getState(),
  });

  register("check_freight_and_customs", {
    title: "Quote freight options and cross-border customs risk",
    description:
      "Checks cutoff times, air/hybrid expedite surcharges, and EU HS 8537.10 customs inspection impact for a specific SKU and quantity.",
    kind: "read",
    parameters: {
      type: "object",
      properties: {
        sku: { type: "string", description: "Product SKU (e.g. IND-CTRL-900)." },
        quantity: { type: "number", description: "Shipment volume in units." },
        customsAlert: {
          type: "boolean",
          description: "Set true to evaluate destination customs inspection & tariff verification impact.",
        },
      },
      required: ["sku", "quantity"],
      additionalProperties: false,
    },
    handler: async (args) => service.checkFreightAndCustoms(args),
  });
}
