// Pure synthetic manufacturing plant capacity data and deterministic S&OP capacity checker.
// Contains zero confidential or real-world company data.

export class FactoryData {
  static PLANT = {
    name: "Apex Precision Plant #2",
    location: "Suzhou Industrial Demo Zone (Synthetic)",
    currency: "USD",
    standardWeeklyCapacityUnits: 800,
    overtimeMaxAddUnits: 500,
    standardCompletionDay: "Tuesday (Next Week, +2 business days late)",
    rushCompletionDay: "Friday 17:00 (On Time)",
    splitBatchSchedule: "Batch 1 (750 units): Friday 17:00 | Batch 2 (500 units): Monday 14:00",
    overtimeSurchargePerUnit: 9.5,
    weekendChangeoverFlatFee: 1850,
    splitBatchExtraSetupFee: 650,
    lines: [
      { id: "LINE-A", name: "SMT & Controller Assembly A", utilizationPct: 86, freeUnitsThisWeek: 420, conflictJob: "JOB-882 (Medical Pump Batch)" },
      { id: "LINE-B", name: "Precision Enclosure & Test B", utilizationPct: 79, freeUnitsThisWeek: 380, conflictJob: "JOB-891 (Standard Stock Replenishment)" },
      { id: "LINE-C", name: "Dedicated Rush / Overtime Cell C", utilizationPct: 35, freeUnitsThisWeek: 500, conflictJob: "Available via overtime shift" },
    ],
  };

  static checkRushCapacity(sku, quantity, targetDay = "Friday") {
    const qty = Number(quantity);
    if (!Number.isFinite(qty) || qty < 1 || qty > 10000) {
      return { ok: false, reason: "Quantity must be an integer between 1 and 10,000 units." };
    }
    const stdFree = FactoryData.PLANT.standardWeeklyCapacityUnits;
    const maxWithOt = stdFree + FactoryData.PLANT.overtimeMaxAddUnits;
    const canMeetFullRush = qty <= maxWithOt;
    const overtimeUnits = Math.max(0, qty - stdFree);
    const fullRushExtraCost = Math.round(overtimeUnits * FactoryData.PLANT.overtimeSurchargePerUnit + FactoryData.PLANT.weekendChangeoverFlatFee);
    const splitBatch1 = Math.min(Math.round(qty * 0.6), stdFree);
    const splitBatch2 = qty - splitBatch1;
    const splitExtraCost = FactoryData.PLANT.splitBatchExtraSetupFee;

    return {
      ok: true,
      plant: FactoryData.PLANT.name,
      sku: String(sku || "IND-CTRL-900"),
      requestedQuantity: qty,
      requestedTarget: String(targetDay),
      standardAvailableUnits: stdFree,
      canMeetStandardByFriday: qty <= stdFree,
      canMeetFullRushByFriday: canMeetFullRush,
      options: {
        standard: {
          earliestCompletion: FactoryData.PLANT.standardCompletionDay,
          extraManufacturingCostUsd: 0,
          conflicts: ["Exceeds standard 800-unit weekly capacity; slips to Tuesday"],
        },
        fullRush: {
          earliestCompletion: canMeetFullRush ? FactoryData.PLANT.rushCompletionDay : "Exceeds max overtime capacity",
          overtimeUnits,
          extraManufacturingCostUsd: fullRushExtraCost,
          conflicts: ["Requires night + Saturday overtime on LINE-C and displacing JOB-891"],
        },
        splitBatch: {
          batch1Units: splitBatch1,
          batch2Units: splitBatch2,
          earliestCompletion: `Batch 1 (${splitBatch1}u): Friday 17:00 | Batch 2 (${splitBatch2}u): Monday 14:00`,
          extraManufacturingCostUsd: splitExtraCost,
          conflicts: ["Minimal disruption; requires one extra line changeover"],
        },
      },
    };
  }
}
