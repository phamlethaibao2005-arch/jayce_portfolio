import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const messagesDir = fileURLToPath(new URL("../messages/", import.meta.url));

function flattenKeys(obj, prefix = "") {
  return Object.entries(obj).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === "object" && !Array.isArray(value)) {
      return flattenKeys(value, path);
    }
    return [path];
  });
}

const en = JSON.parse(readFileSync(`${messagesDir}en.json`, "utf8"));
const vi = JSON.parse(readFileSync(`${messagesDir}vi.json`, "utf8"));

const enKeys = new Set(flattenKeys(en));
const viKeys = new Set(flattenKeys(vi));

const missingInVi = [...enKeys].filter((key) => !viKeys.has(key));
const missingInEn = [...viKeys].filter((key) => !enKeys.has(key));

if (missingInVi.length > 0 || missingInEn.length > 0) {
  if (missingInVi.length > 0) {
    console.error("Missing in vi.json:", missingInVi.join(", "));
  }
  if (missingInEn.length > 0) {
    console.error("Missing in en.json:", missingInEn.join(", "));
  }
  process.exit(1);
}

console.log(`OK: ${enKeys.size} keys match between en.json and vi.json.`);
