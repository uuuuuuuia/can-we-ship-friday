import { SupplierData } from "../js/supplier-data.js";

class BridgeActions {
  static EVERY_SITE = ["*"];

  static registerActions(actions) {
    actions.register(BridgeActions.readStateAction());
    actions.register(BridgeActions.checkAvailabilityAction());
  }

  static readStateAction() {
    return {
      name: "get_supplier_state",
      description: "Read Meridian Materials Supply's public material catalog, standard lead times, and qualified alternate materials.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => ({
        supplier: "Meridian Materials Supply",
        materials: SupplierData.MATERIALS,
        pageUrl: new URL("../index.html", import.meta.url).href,
      }),
    };
  }

  static checkAvailabilityAction() {
    return {
      name: "check_material_availability",
      description: "Check raw material stock, arrival timing, expedite air fees, and qualified alternate material options for a SKU and quantity.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["sku", "quantity"],
        properties: {
          sku: { type: "string", minLength: 1, maxLength: 60, description: "Product SKU code." },
          quantity: { type: "integer", minimum: 1, maximum: 10000, description: "Units needed." },
          delayDays: { type: "integer", minimum: 0, maximum: 14, description: "Optional simulated delay days." },
        },
      },
      execute: (args) => SupplierData.checkMaterialAvailability(args.sku, args.quantity, args.delayDays || 0),
    };
  }
}

export const registerActions = BridgeActions.registerActions;
