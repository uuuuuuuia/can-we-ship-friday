import { SupplierData } from "./js/supplier-data.js";

class SupplierPage {
  constructor() {
    this.delayDays = 0;
    this.lastCheck = SupplierData.checkMaterialAvailability("IND-CTRL-900", 1250, 0);
  }

  getState() {
    return {
      supplier: "Meridian Materials Supply",
      delayAlertActive: this.delayDays > 0,
      delayDays: this.delayDays,
      materials: SupplierData.MATERIALS,
      lastCheck: this.lastCheck,
      pageUrl: typeof window !== "undefined" ? window.location.href : "./index.html",
    };
  }

  checkMaterialAvailability(args) {
    const delay = args.delayDays !== undefined ? Number(args.delayDays) : this.delayDays;
    const res = SupplierData.checkMaterialAvailability(args.sku || "IND-CTRL-900", args.quantity || 1250, delay);
    if (res.ok) {
      this.lastCheck = res;
      this.render();
    }
    return res;
  }

  setDelayScenario(delayDays) {
    this.delayDays = Math.max(0, Number(delayDays) || 0);
    this.lastCheck = SupplierData.checkMaterialAvailability("IND-CTRL-900", 1250, this.delayDays);
    this.render();
    return this.getState();
  }

  render() {
    if (typeof document === "undefined") return;
    const status = document.getElementById("delay-status");
    if (status) {
      status.textContent = this.delayDays > 0
        ? `ALERT: +${this.delayDays}-Day Raw Material Port Delay Active`
        : "NORMAL: All Primary Materials On Schedule";
      status.className = this.delayDays > 0 ? "alert-pill danger" : "alert-pill ok";
    }
    const out = document.getElementById("material-preview");
    if (out) out.textContent = JSON.stringify(this.lastCheck, null, 2);
  }
}

export const App = { page: new SupplierPage() };

if (typeof window !== "undefined") {
  App.page.render();
  document.getElementById("toggle-delay-btn")?.addEventListener("click", () => {
    App.page.setDelayScenario(App.page.delayDays > 0 ? 0 : 2);
  });
}
