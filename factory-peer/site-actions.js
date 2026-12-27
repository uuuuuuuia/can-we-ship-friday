import { App } from "./script.js";

class SiteActions {
  static registerActions(actions) {
    actions.register(SiteActions.readStateAction());
    actions.register(SiteActions.checkCapacityAction());
  }

  static readStateAction() {
    return {
      name: "get_factory_state",
      description: "Read Apex Precision Plant's production lines, utilization, weekly capacity limits, overtime fees, and latest check.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.getState(),
    };
  }

  static checkCapacityAction() {
    return {
      name: "check_rush_capacity",
      description: "Check whether Apex Precision Plant can produce a given SKU quantity by Friday under standard, full-rush overtime, or split-batch options, returning dates and extra manufacturing cost.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["sku", "quantity"],
        properties: {
          sku: { type: "string", minLength: 1, maxLength: 60, description: "Product SKU code." },
          quantity: { type: "integer", minimum: 1, maximum: 10000, description: "Units requested." },
          targetDay: { type: "string", maxLength: 40, description: "Target ship day, e.g. Friday." },
        },
      },
      execute: (args) => App.page.checkRushCapacity(args),
    };
  }
}

export const registerActions = SiteActions.registerActions;
