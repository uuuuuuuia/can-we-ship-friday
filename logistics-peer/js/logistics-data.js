// SwiftRoute Freight & Cross-Border Customs (Peer Site 4)
// 100% synthetic demo data — exposes freight schedules, cutoff times, and EU customs risk alerts.

export const LOGISTICS_CATALOG = Object.freeze({
  carrierName: "SwiftRoute Freight & Customs",
  hubOrigin: "Shanghai Pudong (PVG) / Suzhou Bonded Logistics Park",
  destinationLane: "EU Central Hub (Hamburg / Rotterdam)",
  hsCode: "8537.10",
  hsDescription: "Industrial Control Panels & Motion Controllers (CE / RoHS Verified)",
  lanes: [
    {
      laneId: "LANE-STD-RAIL",
      mode: "Standard Rail + Road Consolidation",
      cutoff: "Monday 18:00 CST",
      transitDays: 5,
      surchargeUsd: 100,
      customsHoldExtraDays: 2,
      customsExpediteFeeUsd: 800,
      capacityStatus: "Open",
    },
    {
      laneId: "LANE-AIR-EXPRESS",
      mode: "Charter Air Express (Full 1,250u)",
      cutoff: "Thursday 16:00 CST",
      transitDays: 1,
      surchargeUsd: 4300,
      customsHoldExtraDays: 1,
      customsExpediteFeeUsd: 1500,
      capacityStatus: "Tight (2 ULDs left)",
    },
    {
      laneId: "LANE-HYBRID-SPLIT",
      mode: "Split-Batch Hybrid (750u Air Thu + 500u Priority Ground)",
      cutoff: "Thursday 16:00 CST (Batch 1)",
      transitDays: 1,
      surchargeUsd: 1900,
      customsHoldExtraDays: 1,
      customsExpediteFeeUsd: 1500,
      capacityStatus: "Guaranteed Slot",
    },
  ],
  tradeCompliance: {
    originCertificate: "Pre-cleared Digital Origin Attestation (Federated)",
    normalClearanceHours: 4,
    alertScenario: {
      code: "EU-CUST-8537-HOLD",
      title: "Destination Customs Inspection & Tariff Verification",
      extraClearanceDays: 1,
      brokerageExpediteUsd: 1500,
      mitigation: "Pre-file digital origin & RoHS attestation via SwiftRoute Green Lane to avoid multi-day port hold.",
    },
  },
});

export class LogisticsService {
  constructor() {
    this.customsAlertActive = false;
  }

  getState() {
    return {
      ok: true,
      carrierName: LOGISTICS_CATALOG.carrierName,
      hubOrigin: LOGISTICS_CATALOG.hubOrigin,
      destinationLane: LOGISTICS_CATALOG.destinationLane,
      hsCode: LOGISTICS_CATALOG.hsCode,
      customsAlertActive: this.customsAlertActive,
      lanes: LOGISTICS_CATALOG.lanes,
      tradeCompliance: LOGISTICS_CATALOG.tradeCompliance,
    };
  }

  checkFreightAndCustoms({ sku = "IND-CTRL-900", quantity = 1250, customsAlert = false } = {}) {
    const qty = Number(quantity);
    if (!Number.isFinite(qty) || qty <= 0) {
      return { ok: false, reason: "Quantity must be a positive number." };
    }
    const alert = Boolean(customsAlert || this.customsAlertActive);
    const alertInfo = LOGISTICS_CATALOG.tradeCompliance.alertScenario;

    return {
      ok: true,
      carrierName: LOGISTICS_CATALOG.carrierName,
      sku,
      quantity: qty,
      hsCode: LOGISTICS_CATALOG.hsCode,
      customsAlertActive: alert,
      options: {
        standard: {
          mode: "Standard Rail + Road",
          cutoff: "Monday 18:00 CST",
          freightSurchargeUsd: 100 + (alert ? alertInfo.brokerageExpediteUsd : 0),
          estimatedArrival: alert ? "Wednesday, Dec 23, 2026 (+1d Customs)" : "Tuesday, Dec 22, 2026",
        },
        fullRushAir: {
          mode: "Charter Air Express (All 1,250u)",
          cutoff: "Thursday 16:00 CST",
          freightSurchargeUsd: 4300 + (alert ? alertInfo.brokerageExpediteUsd : 0),
          estimatedArrival: alert ? "Saturday, Dec 19, 2026 (Customs Hold)" : "Friday, Dec 18, 2026",
        },
        splitBatchHybrid: {
          mode: "Split Hybrid (750u Air + 500u Priority Ground)",
          cutoff: "Thursday 16:00 CST (Batch 1)",
          freightSurchargeUsd: 1900 + (alert ? alertInfo.brokerageExpediteUsd : 0),
          estimatedArrival: alert
            ? "750u Fri Dec 18 (Green Lane Pre-Cleared) + 500u Tue Dec 22"
            : "750u Fri Dec 18 + 500u Mon Dec 21",
        },
      },
      customsAdvisory: alert
        ? `${alertInfo.title}: +$${alertInfo.brokerageExpediteUsd} Green Lane pre-clearance keeps Batch 1 on Friday schedule.`
        : "Normal EU customs clearance (4h electronic release; zero extra tariff surcharge).",
      privacyNotice: "Carrier sees only SKU, volume, and destination lane; buyer pricing and customer identity remain private.",
    };
  }
}

export const logisticsService = new LogisticsService();
