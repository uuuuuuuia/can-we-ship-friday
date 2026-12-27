import { sopEngine } from "./js/sop-engine.js";

function formatUsd(amount) {
  const n = Number(amount);
  return (n < 0 ? "-$" : "$") + Math.abs(n).toLocaleString("en-US");
}

class SopHubPage {
  constructor() {
    this.walkthroughActive = false;
    this.selectedOptionId = "OPT-SPLIT-BATCH";
    this.bindEvents();
    this.render();
  }

  bindEvents() {
    document.querySelector("#btn-run-walkthrough")?.addEventListener("click", () => {
      this.openConsentModal();
    });

    document.querySelector("#btn-consent-approve")?.addEventListener("click", () => {
      this.closeConsentModal();
      this.walkthroughActive = true;
      sopEngine.runFullWalkthroughAudit();
      this.render();
    });

    document.querySelector("#btn-consent-cancel")?.addEventListener("click", () => {
      this.closeConsentModal();
    });

    document.querySelector("#btn-toggle-delay")?.addEventListener("click", () => {
      const nextDelay = sopEngine.delayDays === 0 ? 2 : 0;
      this.walkthroughActive = true;
      if (sopEngine.peerStatuses.factory === "idle") {
        sopEngine.runFullWalkthroughAudit();
      }
      sopEngine.simulateDisruption({ delayDays: nextDelay, customsAlert: sopEngine.customsAlert });
      this.render();
    });

    document.querySelector("#btn-toggle-customs")?.addEventListener("click", () => {
      const nextCustoms = !sopEngine.customsAlert;
      this.walkthroughActive = true;
      if (sopEngine.peerStatuses.factory === "idle") {
        sopEngine.runFullWalkthroughAudit();
      }
      sopEngine.simulateDisruption({ delayDays: sopEngine.delayDays, customsAlert: nextCustoms });
      this.render();
    });

    document.querySelector("#margin-floor-slider")?.addEventListener("input", (e) => {
      sopEngine.setLocalMarginFloor(e.target.value);
      this.render();
    });

    document.querySelector("#btn-commit-plan")?.addEventListener("click", () => {
      this.openCommitModal();
    });

    document.querySelector("#btn-commit-confirm")?.addEventListener("click", () => {
      this.closeCommitModal();
      sopEngine.commitPlan({
        optionId: this.selectedOptionId,
        expectedVersion: sopEngine.version,
        approvedBy: "VP Operations (Human Sign-off)",
      });
      this.render();
    });

    document.querySelector("#btn-commit-cancel")?.addEventListener("click", () => {
      this.closeCommitModal();
    });
  }

  openConsentModal() {
    const modal = document.querySelector("#consent-modal");
    if (modal) modal.hidden = false;
  }

  closeConsentModal() {
    const modal = document.querySelector("#consent-modal");
    if (modal) modal.hidden = true;
  }

  openCommitModal() {
    const evalData = sopEngine.evaluateOptions();
    const chosen = evalData.options.find((o) => o.optionId === this.selectedOptionId) || evalData.options[2];
    const summaryEl = document.querySelector("#commit-modal-summary");
    if (summaryEl) {
      summaryEl.innerHTML = `
        <strong>Plan:</strong> ${chosen.name} (${chosen.optionId})<br>
        <strong>Schedule:</strong> ${chosen.deliverySchedule}<br>
        <strong>Projected Gross Margin:</strong> ${chosen.grossMarginPct}% (${formatUsd(chosen.netMarginUsd)} net) vs ${evalData.grossMarginFloorPct.toFixed(1)}% local floor<br>
        <strong>State Version:</strong> v${sopEngine.version} &middot; <em>Irreversible executive commitment</em>
      `;
    }
    const modal = document.querySelector("#commit-modal");
    if (modal) modal.hidden = false;
  }

  closeCommitModal() {
    const modal = document.querySelector("#commit-modal");
    if (modal) modal.hidden = true;
  }

  renderTopology() {
    const nodes = [
      { id: "#topo-factory", status: sopEngine.peerStatuses.factory, label: "Apex Factory" },
      { id: "#topo-supplier", status: sopEngine.peerStatuses.supplier, label: "Meridian Supplier" },
      { id: "#topo-logistics", status: sopEngine.peerStatuses.logistics, label: "SwiftRoute Customs" },
      { id: "#topo-finance", status: sopEngine.peerStatuses.finance, label: "Local CFO Vault" },
    ];
    for (const n of nodes) {
      const el = document.querySelector(n.id);
      if (!el) continue;
      el.classList.remove("node-idle", "node-ok", "node-alert");
      if (n.status === "ok" || n.status === "ready") {
        el.classList.add(n.status === "ok" ? "node-ok" : "node-idle");
      } else if (n.status === "alert") {
        el.classList.add("node-alert");
      } else {
        el.classList.add("node-idle");
      }
      const badge = el.querySelector(".topo-state");
      if (badge) {
        badge.textContent =
          n.status === "ok"
            ? "Synced"
            : n.status === "alert"
            ? "Disruption Active"
            : n.status === "ready"
            ? "Local Only"
            : "Standby";
      }
    }
  }

  render() {
    const evalData = sopEngine.evaluateOptions();
    this.renderTopology();

    // Update local margin floor display
    const floorValEl = document.querySelector("#margin-floor-value");
    if (floorValEl) {
      floorValEl.textContent = `${evalData.grossMarginFloorPct.toFixed(1)}% Minimum`;
    }

    // Update disruption toggles
    const delayBtn = document.querySelector("#btn-toggle-delay");
    if (delayBtn) {
      delayBtn.textContent = sopEngine.delayDays > 0 ? "Reset Supplier Delay (0d)" : "+2-Day Supplier Port Delay";
      delayBtn.classList.toggle("is-active", sopEngine.delayDays > 0);
    }

    const customsBtn = document.querySelector("#btn-toggle-customs");
    if (customsBtn) {
      customsBtn.textContent = sopEngine.customsAlert ? "Clear EU Customs Alert" : "EU Customs / Tariff Hold";
      customsBtn.classList.toggle("is-active", sopEngine.customsAlert);
    }

    // Update disruption banner
    const banner = document.querySelector("#disruption-banner");
    if (banner) {
      const msgs = [];
      if (sopEngine.delayDays > 0) {
        msgs.push("<strong>Supplier +2d Port Delay:</strong> Switched to qualified alternate alloy <code>MAT-AL6061-ALT</code> (+$900 net).");
      }
      if (sopEngine.customsAlert) {
        msgs.push("<strong>EU Customs Inspection (HS 8537.10):</strong> Activated SwiftRoute Green Lane pre-clearance (+$1,500) to protect Batch 1 Friday arrival.");
      }
      if (msgs.length > 0) {
        banner.hidden = false;
        banner.innerHTML = msgs.join("<br>");
      } else {
        banner.hidden = true;
      }
    }

    // Render 3-option financial table with What-if Delta
    const tbody = document.querySelector("#options-tbody");
    if (tbody) {
      if (!this.walkthroughActive) {
        tbody.innerHTML = `
          <tr>
            <td colspan="6" class="empty-cell">
              Click <strong>"Run 4-Site 'Can We Ship Friday?' Decision"</strong> above to query Factory, Supplier &amp; Cross-Border Logistics peers (zero API key required), or chat with the live BYOK agent below.
            </td>
          </tr>
        `;
      } else {
        tbody.innerHTML = evalData.options
          .map((opt) => {
            const rowClass =
              opt.verdict === "RECOMMENDED"
                ? "row-recommended"
                : opt.verdict === "ESCALATE_CFO"
                ? "row-warning"
                : opt.meetsMarginFloor
                ? "row-warning"
                : "row-rejected";
            const pillClass =
              opt.verdict === "RECOMMENDED"
                ? "pill-pass"
                : opt.verdict === "ESCALATE_CFO"
                ? "pill-warn"
                : opt.meetsMarginFloor
                ? "pill-warn"
                : "pill-fail";
            const deltaHtml =
              opt.deltaMarginPct !== 0
                ? `<span class="delta-pill">${opt.deltaMarginPct > 0 ? "+" : ""}${opt.deltaMarginPct}% (${formatUsd(opt.deltaNetUsd)})</span>`
                : `<span class="subtext">Baseline</span>`;
            return `
              <tr class="${rowClass}">
                <td><strong>${opt.name}</strong><div class="subtext">${opt.optionId}</div></td>
                <td>${opt.deliverySchedule}</td>
                <td>${formatUsd(opt.extraCostUsd)}</td>
                <td>
                  <strong>${opt.grossMarginPct}%</strong> <span class="subtext">(${formatUsd(opt.netMarginUsd)})</span>
                  <div>${deltaHtml}</div>
                </td>
                <td><span class="pill ${pillClass}">${opt.badge}</span></td>
                <td class="rationale-cell">${opt.rationale}</td>
              </tr>
            `;
          })
          .join("");
      }
    }

    // Render commit button & confirmation banner
    const commitBtn = document.querySelector("#btn-commit-plan");
    if (commitBtn) {
      commitBtn.disabled = !this.walkthroughActive || Boolean(sopEngine.committedPlan);
    }

    const commitBanner = document.querySelector("#commit-banner");
    if (commitBanner) {
      if (sopEngine.committedPlan) {
        const c = sopEngine.committedPlan;
        commitBanner.hidden = false;
        commitBanner.innerHTML = `
          <strong>COMMITTED (${c.confirmationCode}):</strong> ${c.optionName} &mdash; ${c.deliverySchedule} &middot;
          Protected Margin: <strong>${c.grossMarginPct}%</strong> (${formatUsd(c.netMarginUsd)}) &middot;
          Signed off by ${c.approvedBy} at ${c.committedAt}.
        `;
      } else {
        commitBanner.hidden = true;
      }
    }

    // Render Privacy Outbound Audit Log
    const auditList = document.querySelector("#privacy-audit-list");
    if (auditList) {
      if (sopEngine.auditLog.length === 0) {
        auditList.innerHTML = `<li class="audit-empty">No external peer calls yet. Every sanitized outbound request and redacted local field appears here in real time.</li>`;
      } else {
        auditList.innerHTML = sopEngine.auditLog
          .map(
            (entry) => `
            <li class="audit-item">
              <div class="audit-head">
                <strong>${entry.peerName}</strong>
                <span>${entry.timestamp}</span>
              </div>
              <div class="audit-endpoint">${entry.endpointLabel}</div>
              <div class="audit-sent"><strong>Sent (Sanitized):</strong> <code>${JSON.stringify(entry.sentPayload)}</code></div>
              <div class="audit-redacted"><strong>Kept Local (sly_data — Never Sent):</strong> ${entry.redactedFields.join(" · ")}</div>
            </li>
          `
          )
          .join("");
      }
    }
  }
}

export const App = {
  page: typeof document !== "undefined" ? new SopHubPage() : null,
  engine: sopEngine,
};
