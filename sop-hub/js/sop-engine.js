// Local-only S&OP Decision Engine & Private Vault (sly_data)
// 100% synthetic demo data — zero real company data.
// Private financial parameters (unit cost, adjustable margin floor, strategic client identity)
// remain strictly inside browser local memory and are NEVER transmitted to external peers.

const INITIAL_PRIVATE_VAULT = Object.freeze({
  clientName: "Nordic MedTech GmbH (Tier-1 EU Account)",
  clientCode: "CUST-NMT-01",
  unitBaseCostUsd: 62.0,
  grossMarginFloorPct: 18.0,
  contractPenaltyPerLateDayUsd: 1200,
});

const INITIAL_ORDER = Object.freeze({
  orderId: "RUSH-2026-1218",
  sku: "IND-CTRL-900",
  skuName: "Industrial Motion Controller (Gen-4)",
  hsCode: "8537.10",
  quantity: 1250,
  unitPriceUsd: 80.0,
  orderRevenueUsd: 100000,
  targetShipDate: "Friday, Dec 18, 2026",
});

const BASELINE_PEER_RESPONSES = {
  factory: {
    siteName: "Apex Precision Plant",
    lineId: "LINE-SMT-02",
    utilizationPct: 86,
    freeStandardUnits: 750,
    fullRushOvertimeUsd: 7800,
    fullRushChangeoverUsd: 1800,
    splitBatchOvertimeUsd: 1400,
  },
  supplier: {
    siteName: "Meridian Materials Supply",
    primaryMaterial: "MAT-AL6061-PRI",
    altMaterial: "MAT-AL6061-ALT (ISO-9001 Qualified)",
    onHandSets: 800,
    altAlloyNetDeltaUsd: 900,
    stdDelayExtraUsd: 600,
    rushAltAlloyUsd: 2100,
  },
  logistics: {
    siteName: "SwiftRoute Freight & Customs",
    hsCode: "8537.10",
    standardFreightUsd: 100,
    fullRushAirUsd: 4300,
    splitBatchHybridUsd: 1900,
    customsExpediteFeeUsd: 1500,
  },
};

export class SopEngine {
  constructor() {
    this.version = 1;
    this.delayDays = 0;
    this.customsAlert = false;
    this.committedPlan = null;
    this.auditLog = [];
    this.peerStatuses = {
      factory: "idle",
      supplier: "idle",
      logistics: "idle",
      finance: "ready",
    };
    this.privateVault = { ...INITIAL_PRIVATE_VAULT };
    this.order = { ...INITIAL_ORDER };
  }

  getPublicSummary() {
    // Strictly strips all sly_data fields (unitBaseCostUsd, grossMarginFloorPct, clientName).
    return {
      orderId: this.order.orderId,
      sku: this.order.sku,
      hsCode: this.order.hsCode,
      quantity: this.order.quantity,
      targetShipDate: this.order.targetShipDate,
      delayDays: this.delayDays,
      customsAlert: this.customsAlert,
      status: this.committedPlan ? `COMMITTED (${this.committedPlan.optionId})` : "UNDER_EVALUATION",
      version: this.version,
      privacyNotice: "Confidential cost, margin floor, and client identity are held locally in browser memory and never shared.",
    };
  }

  setLocalMarginFloor(floorPct) {
    const val = Number(floorPct);
    if (!Number.isFinite(val) || val < 5 || val > 35) return this.evaluateOptions();
    this.privateVault.grossMarginFloorPct = Number(val.toFixed(1));
    // Note: Adjusting local margin floor NEVER triggers external peer calls!
    return this.evaluateOptions();
  }

  recordOutboundAudit(peerName, endpointLabel, sentPayload, redactedFields) {
    this.auditLog.unshift({
      timestamp: new Date().toLocaleTimeString(),
      peerName,
      endpointLabel,
      sentPayload,
      redactedFields,
    });
    if (this.auditLog.length > 15) this.auditLog.pop();
  }

  _computeRaw(delayDays, customsAlert) {
    const rev = this.order.orderRevenueUsd;
    const baseCost = this.order.quantity * this.privateVault.unitBaseCostUsd; // $77,500
    const floor = this.privateVault.grossMarginFloorPct;
    const f = BASELINE_PEER_RESPONSES.factory;
    const s = BASELINE_PEER_RESPONSES.supplier;
    const l = BASELINE_PEER_RESPONSES.logistics;

    const hasDelay = delayDays > 0;
    const hasCustoms = Boolean(customsAlert);
    const customsFee = hasCustoms ? l.customsExpediteFeeUsd : 0;

    // Option A: Standard
    const stdExtra = l.standardFreightUsd + (hasDelay ? s.stdDelayExtraUsd : 0) + customsFee;
    const stdNet = rev - baseCost - stdExtra;
    const stdPct = Number(((stdNet / rev) * 100).toFixed(1));
    const stdShip =
      hasDelay && hasCustoms
        ? "Fri, Dec 25 (Late +7d · Port + Customs)"
        : hasDelay
        ? "Thu, Dec 24 (Late +6d · Port Delay)"
        : hasCustoms
        ? "Wed, Dec 23 (Late +5d · Customs Hold)"
        : "Tue, Dec 22 (Late +4d)";

    // Option B: Full Rush
    const rushExtra =
      f.fullRushOvertimeUsd +
      f.fullRushChangeoverUsd +
      l.fullRushAirUsd +
      (hasDelay ? s.rushAltAlloyUsd : 0) +
      customsFee;
    const rushNet = rev - baseCost - rushExtra;
    const rushPct = Number(((rushNet / rev) * 100).toFixed(1));
    const rushShip = hasCustoms
      ? "Sat, Dec 19 (Customs Inspection Hold)"
      : hasDelay
      ? "Fri, Dec 18 (Alt Alloy + Charter Air)"
      : "Fri, Dec 18 (100% On-Time)";

    // Option C: Split-Batch Hybrid
    const splitExtra =
      f.splitBatchOvertimeUsd +
      l.splitBatchHybridUsd +
      (hasDelay ? s.altAlloyNetDeltaUsd : 0) +
      customsFee;
    const splitNet = rev - baseCost - splitExtra;
    const splitPct = Number(((splitNet / rev) * 100).toFixed(1));
    const splitShip =
      hasDelay && hasCustoms
        ? "750u Fri Dec 18 (Green Lane + Alt Alloy) + 500u Wed Dec 23"
        : hasDelay
        ? "750u Fri Dec 18 (Alt Alloy) + 500u Tue Dec 22"
        : hasCustoms
        ? "750u Fri Dec 18 (Green Lane Pre-Cleared) + 500u Tue Dec 22"
        : "750u Fri Dec 18 (Air) + 500u Mon Dec 21 (Ground)";

    return [
      {
        optionId: "OPT-STANDARD",
        name: "Standard Production + Rail",
        deliverySchedule: stdShip,
        meetsFridayTarget: false,
        extraCostUsd: stdExtra,
        netMarginUsd: stdNet,
        grossMarginPct: stdPct,
        meetsMarginFloor: stdPct >= floor,
        verdict: "REJECTED_LATE",
        badge: "Late Delivery",
        rationale: "Protects margin but misses Friday target; risks strategic EU customer SLA penalty.",
      },
      {
        optionId: "OPT-FULL-RUSH",
        name: "Full Rush (All 1,250u Air)",
        deliverySchedule: rushShip,
        meetsFridayTarget: !hasCustoms,
        extraCostUsd: rushExtra,
        netMarginUsd: rushNet,
        grossMarginPct: rushPct,
        meetsMarginFloor: rushPct >= floor,
        verdict: "REJECTED_MARGIN",
        badge: `Below ${floor.toFixed(1)}% Floor`,
        rationale: "Overtime ($9,600) + Charter Air ($4,300)" + (hasCustoms ? " + Customs ($1,500)" : "") + ` drops margin to ${rushPct}%.`,
      },
      {
        optionId: "OPT-SPLIT-BATCH",
        name: hasDelay || hasCustoms ? "Split-Batch Hybrid (Mitigated)" : "Split-Batch Hybrid Commit",
        deliverySchedule: splitShip,
        meetsFridayTarget: true,
        extraCostUsd: splitExtra,
        netMarginUsd: splitNet,
        grossMarginPct: splitPct,
        meetsMarginFloor: splitPct >= floor,
        verdict: splitPct >= floor ? "RECOMMENDED" : "ESCALATE_CFO",
        badge: splitPct >= floor ? "Recommended" : `Below ${floor.toFixed(1)}% Floor (CFO Escalation)`,
        rationale:
          splitPct >= floor
            ? `Ships 750u Friday via guaranteed air slot + 500u follow-up; holds ${splitPct}% margin above ${floor.toFixed(1)}% floor.`
            : `Combined disruptions push margin to ${splitPct}% (below your ${floor.toFixed(1)}% floor); requires CFO waiver or partial customer expedite fee.`,
      },
    ];
  }

  evaluateOptions(delayDays = this.delayDays, customsAlert = this.customsAlert) {
    this.delayDays = Number(delayDays) || 0;
    this.customsAlert = Boolean(customsAlert);
    const baseline = this._computeRaw(0, false);
    const current = this._computeRaw(this.delayDays, this.customsAlert);

    const options = current.map((opt, idx) => {
      const base = baseline[idx];
      const deltaMarginPct = Number((opt.grossMarginPct - base.grossMarginPct).toFixed(1));
      const deltaNetUsd = opt.netMarginUsd - base.netMarginUsd;
      return { ...opt, deltaMarginPct, deltaNetUsd };
    });

    const splitOpt = options[2];
    return {
      ok: true,
      orderId: this.order.orderId,
      sku: this.order.sku,
      hsCode: this.order.hsCode,
      quantity: this.order.quantity,
      orderRevenueUsd: this.order.orderRevenueUsd,
      delayDays: this.delayDays,
      customsAlert: this.customsAlert,
      grossMarginFloorPct: this.privateVault.grossMarginFloorPct,
      recommendedOptionId: splitOpt.meetsMarginFloor ? "OPT-SPLIT-BATCH" : "ESCALATE_CFO",
      options,
      version: this.version,
    };
  }

  simulateDisruption({ delayDays = this.delayDays, customsAlert = this.customsAlert } = {}) {
    const days = Number(delayDays);
    if (!Number.isFinite(days) || days < 0 || days > 14) {
      return { ok: false, reason: "delayDays must be between 0 and 14." };
    }
    const delayChanged = days !== this.delayDays;
    const customsChanged = Boolean(customsAlert) !== this.customsAlert;

    this.delayDays = days;
    this.customsAlert = Boolean(customsAlert);
    this.version += 1;

    const redacted = [
      "unitBaseCostUsd ($62.00)",
      `grossMarginFloorPct (${this.privateVault.grossMarginFloorPct.toFixed(1)}%)`,
      "clientName (Nordic MedTech GmbH)",
    ];

    if (delayChanged) {
      this.peerStatuses.supplier = days > 0 ? "alert" : "ok";
      this.recordOutboundAudit(
        "Meridian Materials Supply",
        "supplier_materials_agent → check_material_availability",
        { sku: this.order.sku, quantity: this.order.quantity, delayDays: this.delayDays },
        redacted
      );
    }
    if (customsChanged) {
      this.peerStatuses.logistics = this.customsAlert ? "alert" : "ok";
      this.recordOutboundAudit(
        "SwiftRoute Freight & Customs",
        "logistics_customs_agent → check_freight_and_customs",
        { sku: this.order.sku, hsCode: this.order.hsCode, quantity: this.order.quantity, customsAlert: this.customsAlert },
        redacted
      );
    }
    return this.evaluateOptions(this.delayDays, this.customsAlert);
  }

  runFullWalkthroughAudit() {
    this.auditLog = [];
    this.peerStatuses = {
      factory: "ok",
      supplier: this.delayDays > 0 ? "alert" : "ok",
      logistics: this.customsAlert ? "alert" : "ok",
      finance: "ok",
    };
    const redacted = [
      "unitBaseCostUsd ($62.00)",
      `grossMarginFloorPct (${this.privateVault.grossMarginFloorPct.toFixed(1)}%)`,
      "clientName (Nordic MedTech GmbH)",
      "orderRevenueUsd ($100,000)",
    ];
    this.recordOutboundAudit(
      "Apex Precision Plant",
      "factory_capacity_agent → check_rush_capacity",
      { sku: this.order.sku, quantity: this.order.quantity, targetDate: "2026-12-18" },
      redacted
    );
    this.recordOutboundAudit(
      "Meridian Materials Supply",
      "supplier_materials_agent → check_material_availability",
      { sku: this.order.sku, quantity: this.order.quantity, delayDays: this.delayDays },
      redacted
    );
    this.recordOutboundAudit(
      "SwiftRoute Freight & Customs",
      "logistics_customs_agent → check_freight_and_customs",
      { sku: this.order.sku, hsCode: this.order.hsCode, quantity: this.order.quantity, customsAlert: this.customsAlert },
      redacted
    );
    return this.evaluateOptions(this.delayDays, this.customsAlert);
  }

  commitPlan({ optionId, expectedVersion, approvedBy = "Operations Director" }) {
    if (expectedVersion !== undefined && Number(expectedVersion) !== this.version) {
      return {
        ok: false,
        reason: `State version mismatch (expected ${expectedVersion}, current ${this.version}). Re-evaluate options before committing.`,
      };
    }
    const evalResult = this.evaluateOptions(this.delayDays, this.customsAlert);
    const chosen = evalResult.options.find((o) => o.optionId === optionId);
    if (!chosen) {
      return { ok: false, reason: `Unknown optionId "${optionId}". Choose OPT-STANDARD, OPT-FULL-RUSH, or OPT-SPLIT-BATCH.` };
    }
    this.version += 1;
    const confirmationCode = `SOP-${this.order.orderId.slice(-4)}-${String(this.version).padStart(2, "0")}`;
    this.committedPlan = {
      confirmationCode,
      optionId: chosen.optionId,
      optionName: chosen.name,
      deliverySchedule: chosen.deliverySchedule,
      grossMarginPct: chosen.grossMarginPct,
      netMarginUsd: chosen.netMarginUsd,
      approvedBy,
      committedAt: new Date().toLocaleString(),
      delayDaysAtCommit: this.delayDays,
      customsAlertAtCommit: this.customsAlert,
    };
    return {
      ok: true,
      committed: this.committedPlan,
      version: this.version,
    };
  }
}

export const sopEngine = new SopEngine();
