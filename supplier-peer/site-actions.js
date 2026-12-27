import { App } from "./script.js";

class SiteActions {
  static registerActions(actions) {
    actions.register(SiteActions.readStateAction());
    actions.register(SiteActions.checkAvailabilityAction());
  }

  static readStateAction() {
    return {
      name: "get_supplier_state",
      description: "Read Meridian Materials Supply's current inventory, lead times, alternate qualified materials, and whether a port delay alert is active.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.getState(),
    };
  }

  static checkAvailabilityAction() {
    return {
      name: "check_material_availability",
      description: "Check raw material inventory, shortfall, arrival day, air-expedite fees, and qualified alternate alloy availability for a SKU and quantity.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["sku", "quantity"],
        properties: {
          sku: { type: "string", minLength: 1, maxLength: 60, description: "Product SKU code." },
          quantity: { type: "integer", minimum: 1, maximum: 10000, description: "Units needed." },
          delayDays: { type: "integer", minimum: 0, maximum: 14, description: "Optional simulated delay days (0 or 2)." },
        },
      },
      execute: (args) => App.page.checkMaterialAvailability(args),
    };
  }
}

export const registerActions = SiteActions.registerActions;
