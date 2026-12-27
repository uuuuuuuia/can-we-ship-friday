#!/usr/bin/env node
/**
 * Rewrites the 3 external partner origins in sop-hub/ (HOCON, agent-manifest.json, links.json)
 * and rebuilds + verifies sop-hub with Cognizant's official build_network.mjs.
 *
 * Usage:
 *   node set_partner_urls.mjs \
 *     --factory https://apex-factory.example \
 *     --supplier https://meridian-materials.example \
 *     --logistics https://swiftroute-logistics.example
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const args = process.argv.slice(2);
function getArg(flag) {
  const idx = args.indexOf(flag);
  return idx >= 0 && args[idx + 1] ? args[idx + 1].replace(/\/+$/, "") : null;
}

const factoryOrigin = getArg("--factory");
const supplierOrigin = getArg("--supplier");
const logisticsOrigin = getArg("--logistics");

if (!factoryOrigin || !supplierOrigin || !logisticsOrigin) {
  console.error("Usage: node set_partner_urls.mjs --factory <https-origin> --supplier <https-origin> --logistics <https-origin>");
  process.exit(1);
}

const rootDir = path.dirname(new URL(import.meta.url).pathname);
const sopDir = path.join(rootDir, "sop-hub");

const factoryNet = `${factoryOrigin}/apex_factory_ops`;
const supplierNet = `${supplierOrigin}/meridian_materials`;
const logisticsNet = `${logisticsOrigin}/swiftroute_logistics`;

// 1. Update ship_friday_sop.hocon
const hoconPath = path.join(sopDir, "ship_friday_sop.hocon");
let hocon = fs.readFileSync(hoconPath, "utf8");
hocon = hocon
  .replace(/https:\/\/[^"\s]+\/apex_factory_ops/g, factoryNet)
  .replace(/https:\/\/[^"\s]+\/meridian_materials/g, supplierNet)
  .replace(/https:\/\/[^"\s]+\/swiftroute_logistics/g, logisticsNet);
fs.writeFileSync(hoconPath, hocon, "utf8");

// 2. Update agent-manifest.json
const manifestPath = path.join(sopDir, "agent-manifest.json");
const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
manifest.allowed_peers = [factoryOrigin, supplierOrigin, logisticsOrigin];
fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n", "utf8");

// 3. Update links.json
const linksPath = path.join(sopDir, "links.json");
const links = JSON.parse(fs.readFileSync(linksPath, "utf8"));
for (const item of links.links) {
  if (item.id === "apex-precision-plant") {
    item.url = factoryNet;
    item.origin = factoryOrigin;
  } else if (item.id === "meridian-materials-supply") {
    item.url = supplierNet;
    item.origin = supplierOrigin;
  } else if (item.id === "swiftroute-freight-customs") {
    item.url = logisticsNet;
    item.origin = logisticsOrigin;
  }
}
fs.writeFileSync(linksPath, JSON.stringify(links, null, 2) + "\n", "utf8");

console.log("Updated sop-hub partner origins:");
console.log("  Factory  :", factoryNet);
console.log("  Supplier :", supplierNet);
console.log("  Logistics:", logisticsNet);

// 4. Rebuild & --check if _official_ref/build_network.mjs is present
const buildScript = path.join(rootDir, "_official_ref/skills/agentify-website/scripts/build_network.mjs");
if (fs.existsSync(buildScript)) {
  console.log("\nRunning official build_network.mjs + --check...");
  execFileSync(process.execPath, [buildScript, "ship_friday_sop.hocon", "--manifest", "agent-manifest.json"], {
    cwd: sopDir,
    stdio: "inherit",
  });
  execFileSync(process.execPath, [buildScript, "ship_friday_sop.hocon", "--manifest", "agent-manifest.json", "--check"], {
    cwd: sopDir,
    stdio: "inherit",
  });
}
