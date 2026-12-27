import { App } from "./script.js";

export class AssistantMount {
  static GREETING =
    "I am the Can We Ship Friday? S&OP Coordinator. Ask me whether we can ship the $100,000 rush order of 1,250 IND-CTRL-900 units by Friday—I will consult Apex Precision Plant and Meridian Materials Supply while keeping your unit cost and 18.0% margin floor strictly local.";

  static DIALOGS = {
    commit_delivery_plan: {
      title: "Confirm Executive Delivery Commitment",
      body: (args) =>
        `Commit delivery plan ${args.optionId} (state version v${args.expectedVersion})? This action locks production & material allocation and cannot be automatically undone.`,
      confirmLabel: "Approve & Commit Plan",
      cancelLabel: "Cancel",
    },
  };

  static async start() {
    const status = document.querySelector("#assistant-status");
    const siteBase = new URL("./", import.meta.url).href;
    try {
      const { boot } = await import("./runtime/index.js");
      const booted = await boot("#agent-app", {
        originUrl: siteBase,
        sandboxWorkerUrl: new URL("runtime/sandbox-worker.js", siteBase).href,
        dialogs: AssistantMount.DIALOGS,
      });
      AssistantMount.engine = booted.engine;
      const needsKey =
        !booted.engine.mockLLM &&
        !booted.engine.publisherFundedLLM &&
        (!booted.engine.byokKey || booted.engine.byokKey === "demo");
      if (status) {
        status.textContent = needsKey
          ? "Live BYOK Agent ready. Paste an API key below to run live cross-site LLM delegation, or use the Zero-Key Decision Cockpit above."
          : "Live S&OP Agent connected to Apex Precision Plant & Meridian Materials Supply.";
      }
      if (!needsKey) {
        const first = document.querySelector("#ns-msgs .ns-msg.bot");
        if (first) first.textContent = AssistantMount.GREETING;
      }
      return booted.engine;
    } catch (error) {
      if (status) {
        status.textContent =
          "Assistant runtime could not load. You can still run the full Zero-Key Decision Cockpit above.";
      }
      console.error("S&OP Hub assistant startup failed", error);
      return null;
    }
  }
}

if (typeof window !== "undefined") {
  await AssistantMount.start();
}
