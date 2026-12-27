import { App } from "./script.js";

export class AssistantMount {
  static GREETING =
    "I am the SwiftRoute Freight & Customs agent. Ask me about EU freight cutoff times, air/hybrid expedite surcharges, or HS 8537.10 customs compliance risks.";
  static DIALOGS = {};

  static async start() {
    const status = document.querySelector("#assistant-status");
    const siteBase = new URL("./", import.meta.url).href;
    try {
      const { boot } = await import("./runtime/index.js");
      const booted = await boot("#agent-app", {
        originUrl: siteBase,
        sandboxWorkerUrl: new URL("runtime/sandbox-worker.js", siteBase).href,
      });
      AssistantMount.engine = booted.engine;
      const needsKey =
        !booted.engine.mockLLM &&
        !booted.engine.publisherFundedLLM &&
        (!booted.engine.byokKey || booted.engine.byokKey === "demo");
      if (status) {
        status.textContent = needsKey
          ? "Assistant ready (BYOK). Add your AI provider key below, or call this site from the S&OP Hub."
          : "Assistant connected to SwiftRoute Freight & Customs.";
      }
      if (!needsKey) {
        const first = document.querySelector("#ns-msgs .ns-msg.bot");
        if (first) first.textContent = AssistantMount.GREETING;
      }
      return booted.engine;
    } catch (error) {
      if (status) {
        status.textContent = "Assistant could not load. You can still inspect freight lanes and cutoffs above.";
      }
      console.error("Logistics assistant startup failed", error);
      return null;
    }
  }
}

if (typeof window !== "undefined") {
  await AssistantMount.start();
}
