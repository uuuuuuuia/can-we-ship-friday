import { logisticsService, LOGISTICS_CATALOG } from "./js/logistics-data.js";

class LogisticsPage {
  constructor() {
    this.render();
  }

  render() {
    const tbody = document.querySelector("#lanes-tbody");
    if (tbody) {
      tbody.innerHTML = LOGISTICS_CATALOG.lanes
        .map(
          (lane) => `
          <tr>
            <td><strong>${lane.mode}</strong><div class="sub">${lane.laneId}</div></td>
            <td>${lane.cutoff}</td>
            <td>${lane.transitDays} day(s)</td>
            <td>$${lane.surchargeUsd.toLocaleString("en-US")}</td>
            <td><span class="pill">${lane.capacityStatus}</span></td>
          </tr>
        `
        )
        .join("");
    }
  }
}

export const App = {
  page: typeof document !== "undefined" ? new LogisticsPage() : null,
  service: logisticsService,
};
