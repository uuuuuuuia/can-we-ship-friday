// Pure synthetic raw material supplier catalog & disruption simulator.
// Contains zero confidential or real-world company data.

export class SupplierData {
  static MATERIALS = [
    {
      sku: "IND-CTRL-900",
      materialCode: "MAT-AL7075",
      name: "Precision CNC Alloy Housing 7075",
      onHandUnits: 1400,
      standardLeadDays: 1,
      airExpediteFeeUsd: 1600,
      unitPriceUsd: 18.5,
      alternate: {
        materialCode: "MAT-AL6061-ALT",
        name: "Qualified Precision Alloy Housing 6061-T6 (ISO-9001 Cert)",
        onHandUnits: 900,
        leadDays: 1,
        unitDeltaUsd: 1.4,
        expediteFeeUsd: 950,
      },
    },
    {
      sku: "IND-CTRL-900",
      materialCode: "MAT-PCB42",
      name: "Industrial Controller Sensor PCB Rev 4.2",
      onHandUnits: 1600,
      standardLeadDays: 1,
      airExpediteFeeUsd: 1100,
      unitPriceUsd: 24.0,
      alternate: null,
    },
  ];

  static checkMaterialAvailability(sku = "IND-CTRL-900", quantity = 1250, delayDays = 0) {
    const qty = Number(quantity);
    const delay = Math.max(0, Number(delayDays) || 0);
    if (!Number.isFinite(qty) || qty < 1 || qty > 10000) {
      return { ok: false, reason: "Quantity must be between 1 and 10,000 units." };
    }
    const items = SupplierData.MATERIALS.filter((m) => m.sku === String(sku));
    if (!items.length) {
      return { ok: false, reason: `Unknown SKU "${sku}". Available SKU: IND-CTRL-900.` };
    }
    const primary = items[0];
    const delayed = delay > 0;
    const immediateUnits = delayed ? 550 : primary.onHandUnits;
    const shortfall = Math.max(0, qty - immediateUnits);

    return {
      ok: true,
      supplier: "Meridian Materials Supply",
      sku: String(sku),
      requestedQuantity: qty,
      delayAlertActive: delayed,
      delayDays: delay,
      primaryMaterial: {
        materialCode: primary.materialCode,
        name: primary.name,
        immediateUnitsAvailable: immediateUnits,
        shortfallUnits: shortfall,
        arrivalDay: delayed ? `Monday (+${delay} day port customs delay)` : "Wednesday 10:00 (On Schedule)",
        expediteAirFeeUsd: delayed ? primary.airExpediteFeeUsd : 0,
      },
      alternateOption: primary.alternate ? {
        ...primary.alternate,
        canCoverShortfall: shortfall <= primary.alternate.onHandUnits,
        estimatedExtraCostUsd: shortfall > 0 ? Math.round(shortfall * primary.alternate.unitDeltaUsd + primary.alternate.expediteFeeUsd) : 0,
      } : null,
    };
  }
}
