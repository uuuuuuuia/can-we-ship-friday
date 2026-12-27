# Can We Ship Friday?

**A 4-site federated Open Agentic Web (MVP Profile 0.3) Commit-to-Promise & cross-border risk decision network for SMB manufacturers.**

> Built for the **Cognizant Open Agentic Web Challenge** · Apache-2.0 Open Source · 100% Synthetic Demo Data.

## The Problem
When an SMB manufacturer receives a **$100,000 rush export order** (`1,250 × IND-CTRL-900`, EU destination HS `8537.10`) due Friday, deciding whether to accept requires coordinating four separate companies—the internal S&OP team, the factory floor, the raw material supplier, and the cross-border freight/customs carrier. Enterprise control towers (like Kinaxis or Altana) cost six figures and months of ERP integration, while no company wants to dump its unit costs, gross margin floor, or customer list into a shared central database.

## How It Works (4 Independent Agentic Websites)
Each participant runs an independent static website with unmodified official Cognizant `runtime/`, `.well-known/` discovery files, `agent-manifest.json`, and `bridge/action-bridge.html`:

| Site Folder | Network Name | Role | Shared via Bridge | Kept Strictly Private |
|---|---|---|---|---|
| `sop-hub/` | `ship_friday_sop` | Executive S&OP Decision Hub | Sanitized public order summary only | Unit base cost (`$62`), adjustable CFO margin floor (`18.0%`), client name (`Nordic MedTech GmbH`) |
| `factory-peer/` | `apex_factory_ops` | Apex Precision Plant | Line utilization (`86%`), free capacity (`750u`), overtime & split-batch quotes | Other customers' schedules & internal plant costs |
| `supplier-peer/` | `meridian_materials` | Meridian Materials Supply | Inventory (`800` sets), `+2d` port delay alerts, qualified alt alloy (`MAT-AL6061-ALT`) | Upstream supplier purchase prices |
| `logistics-peer/` | `swiftroute_logistics` | SwiftRoute Freight & Customs | Air/hybrid cutoffs, expedite surcharges, EU HS `8537.10` customs hold & Green Lane | Carrier contract tariffs & other shippers' manifests |

### Dual-Mode Experience for Judges
1. **Zero-Key Interactive Walkthrough**: Click **Run 4-Site "Can We Ship Friday?" Decision** directly in the browser (no API key required) to inspect the cross-site consent card, 3-option financial table with concurrent What-if deltas, live **+2-Day Supplier Port Delay** and **EU Customs / Tariff Hold** stress tests, local **CFO Margin Floor Slider (`sly_data`)**, **Outbound Privacy & Redaction Audit**, and human sign-off confirmation dialog.
2. **Live BYOK Open Agentic Web Runtime**: Expand **AI model settings** in the embedded Cognizant runtime below the cockpit to connect your own API key (Otari, OpenRouter, OpenAI, or compatible CORS router) and run live cross-origin multi-agent delegation across all 4 sites.

## Privacy & Data Notice
- In Zero-Key Walkthrough mode, all financial calculations run deterministically in local browser memory; no external API calls are made.
- In Live BYOK mode, the embedded assistant sends your chat messages and the page data its tools read to the LLM provider you configure. Confidential local vault fields (`unitBaseCostUsd`, `grossMarginFloorPct`, `clientName`) are never included in cross-site partner tool requests.
- If you test with your own API key on a shared machine, click **Delete setup** under **Advanced settings (optional)** and close the browser tab when finished.

## Running Locally (4 Independent Origins)
Requires Node.js (v20+) and a local clone of `cognizant-ai-labs/agentic-web` in `_official_ref/`:

```bash
bash start_local_demo.sh
```

This launches all 4 sites with CORS headers via Cognizant's official `serve_site.mjs` on ports `8080` (`sop-hub`), `8081` (`factory-peer`), `8082` (`supplier-peer`), and `8083` (`logistics-peer`).

## Deploying as 4 Independent HTTPS Origins (Cloudflare Pages)
Each site folder includes a Cloudflare Pages `_headers` file configuring `Access-Control-Allow-Origin: *` on discovery/manifest files and the required `Content-Security-Policy` on `/runtime/sandbox-worker.js` (without blocking `bridge/action-bridge.html` framing).

1. Push this repository to a public GitHub repo.
2. Create 4 Cloudflare Pages projects connected to the repo with build output directories set to `sop-hub`, `factory-peer`, `supplier-peer`, and `logistics-peer` (no build command needed).
3. Wire the 3 live peer origins into `sop-hub` and re-run official conformance checks:

```bash
node set_partner_urls.mjs \
  --factory https://apex-factory.example \
  --supplier https://meridian-materials.example \
  --logistics https://swiftroute-logistics.example
```

4. Push the updated `sop-hub/` commit and verify all 4 origins against the Open Agentic Web conformance checker.

## License
Apache-2.0 (see `LICENSE`).
