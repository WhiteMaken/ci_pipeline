#!/usr/bin/env node
/**
 * GitHub Actions Pinning Check
 *
 * Verifies that all `uses:` references in workflow files are pinned
 * to a full commit SHA (40 hex chars), not a mutable tag like @v4.
 *
 * Prevents the tj-actions/changed-files supply chain attack pattern
 * (CVE-2025-30066) where a tag was retroactively moved to a malicious commit.
 *
 * Usage: node .github/scripts/check-action-pinning.mjs
 * Exit 0: All actions pinned. Exit 1: Unpinned actions found.
 */

import { readFileSync, readdirSync } from "node:fs";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const WORKFLOWS_DIR = join(ROOT, ".github", "workflows");

const SHA_PATTERN = /^[a-f0-9]{40}$/;
const errors = [];
let checked = 0;

function checkWorkflow(filePath) {
  const content = readFileSync(filePath, "utf-8");
  const lines = content.split("\n");
  const relativePath = filePath.replace(ROOT + "/", "");

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const match = line.match(/^\s*-?\s*uses:\s*(\S+)/);
    if (!match) continue;

    const ref = match[1];
    // Skip local actions (./) and docker images
    if (ref.startsWith("./") || ref.startsWith("docker://")) continue;

    checked++;
    const parts = ref.split("@");
    if (parts.length !== 2) {
      errors.push({
        file: relativePath,
        line: i + 1,
        ref,
        issue: "Missing @ref (no version specified)",
      });
      continue;
    }

    const version = parts[1];
    if (!SHA_PATTERN.test(version)) {
      errors.push({
        file: relativePath,
        line: i + 1,
        ref,
        issue: `Not SHA-pinned (uses tag: @${version})`,
      });
    }
  }
}

// Check all workflow files
const files = readdirSync(WORKFLOWS_DIR).filter(
  (f) => f.endsWith(".yml") || f.endsWith(".yaml")
);

console.log("=== GitHub Actions Pinning Check ===\n");
console.log(`Scanning ${files.length} workflow files...\n`);

for (const file of files) {
  checkWorkflow(join(WORKFLOWS_DIR, file));
}

console.log(`Checked ${checked} action references.\n`);

if (errors.length === 0) {
  console.log("✅ All actions are SHA-pinned.\n");
  process.exit(0);
}

console.log(`❌ ${errors.length} unpinned action reference(s) found:\n`);
for (const err of errors) {
  console.log(`  ${err.file}:${err.line}`);
  console.log(`    ${err.ref}`);
  console.log(`    → ${err.issue}\n`);
}

console.log("---");
console.log("Fix: Pin actions to full commit SHAs, e.g.:");
console.log("  uses: actions/checkout@d23441a48e516b6c34aea4fa41551a30e30af803 # v5");
console.log("\nFind SHAs at: https://github.com/<owner>/<repo>/commits/<tag>\n");

process.exit(1);
