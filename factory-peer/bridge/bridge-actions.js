import { FactoryData } from "../js/factory-data.js";

class BridgeActions {
  static EVERY_SITE = ["*"];

  static registerActions(actions) {
    actions.register(BridgeActions.readStateAction());
    actions.register(BridgeActions.checkCapacityAction());
  }

  static readStateAction() {
    return {
      name: "get_factory_state",
      description: "Read Apex Precision Plant's public production line capacity, utilization, and overtime surcharge rules.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => ({
        plant: FactoryData.PLANT,
        pageUrl: new URL("../index.html", import.meta.url).href,
      }),
    };
  }

  static checkCapacityAction() {
    return {
      name: "check_rush_capacity",
      description: "Check Apex Precision Plant's standard, full-rush overtime, and split-batch completion dates and extra cost for a SKU and quantity.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["sku", "quantity"],
        properties: {
          sku: { type: "string", minLength: 1, maxLength: 60, description: "Product SKU code." },
          quantity: { type: "integer", minimum: 1, maximum: 10000, description: "Units requested." },
          targetDay: { type: "string", maxLength: 40, description: "Target ship day." },
        },
      },
      execute: (args) => FactoryData.checkRushCapacity(args.sku, args.quantity, args.targetDay || "Friday"),
    };
  }
}

export const registerActions = BridgeActions.registerActions;
