import { FactoryData } from "./js/factory-data.js";

class FactoryPage {
  constructor() {
    this.lastCheck = FactoryData.checkRushCapacity("IND-CTRL-900", 1250, "Friday");
  }

  getState() {
    return {
      plant: FactoryData.PLANT,
      lastCheck: this.lastCheck,
      pageUrl: typeof window !== "undefined" ? window.location.href : "./index.html",
    };
  }

  checkRushCapacity(args) {
    const result = FactoryData.checkRushCapacity(args.sku, args.quantity, args.targetDay || "Friday");
    if (result.ok) {
      this.lastCheck = result;
      this.render();
    }
    return result;
  }

  render() {
    if (typeof document === "undefined") return;
    const grid = document.getElementById("lines-grid");
    if (grid) {
      grid.innerHTML = FactoryData.PLANT.lines.map((l) => `
        <div class="card">
          <h3>${l.id} — ${l.name}</h3>
          <p><strong>Utilization:</strong> ${l.utilizationPct}% &nbsp;|&nbsp; <strong>Free This Week:</strong> ${l.freeUnitsThisWeek} units</p>
          <p class="muted">Active Job: ${l.conflictJob}</p>
        </div>
      `).join("");
    }
    const out = document.getElementById("capacity-preview");
    if (out && this.lastCheck?.ok) {
      out.textContent = JSON.stringify(this.lastCheck.options, null, 2);
    }
  }
}

export const App = { page: new FactoryPage() };

if (typeof window !== "undefined") {
  App.page.render();
  document.getElementById("check-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    App.page.checkRushCapacity({
      sku: String(fd.get("sku") || "IND-CTRL-900"),
      quantity: Number(fd.get("quantity") || 1250),
      targetDay: "Friday",
    });
  });
}
