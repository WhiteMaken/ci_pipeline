#!/usr/bin/env node
/**
 * CWE-306: Missing Authentication — RPC Auth Coverage Check
 *
 * This script prevents the ByteDance CVE-2026-81735 pattern:
 * a new RPC method added without an entry in the auth scope mapping.
 *
 * It extracts all RPC method names from the contracts and verifies
 * each one has a corresponding entry in RPC_REQUIRED_SCOPES.
 *
 * Usage: node .github/scripts/check-rpc-auth-coverage.mjs
 * Exit 0: All methods covered. Exit 1: Missing auth mappings found.
 */

import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

// ──────────────────────────────────────────────────
// Helper: Extract keys from a TypeScript object literal
// ──────────────────────────────────────────────────
function extractObjectKeys(filePath, objectName) {
  const content = readFileSync(resolve(ROOT, filePath), "utf-8");
  
  // Find the object declaration: export const OBJECT_NAME = {
  const startPattern = new RegExp(
    `(?:export\\s+)?const\\s+${objectName}\\s*=\\s*\\{`,
    "m"
  );
  const startMatch = content.match(startPattern);
  if (!startMatch) {
    console.warn(`⚠️  Could not find ${objectName} in ${filePath}`);
    return [];
  }
  
  // Find the matching closing brace by counting braces
  let braceCount = 1;
  let pos = startMatch.index + startMatch[0].length;
  const startPos = pos;
  
  while (pos < content.length && braceCount > 0) {
    if (content[pos] === "{") braceCount++;
    if (content[pos] === "}") braceCount--;
    pos++;
  }
  
  const objectBody = content.slice(startPos, pos - 1);
  
  // Extract keys: matches "keyName:" or "[SOME_CONSTANT]:" at the start of a line
  const keys = [];
  const keyPattern = /^\s*(?:\[([^\]]+)\]|([a-zA-Z_$][a-zA-Z0-9_$]*))\s*:/gm;
  let match;
  while ((match = keyPattern.exec(objectBody)) !== null) {
    // For computed keys like [WS_METHODS.foo], extract the property name
    if (match[1]) {
      // Computed key: [WS_METHODS.projectsListEntries] → extract "projectsListEntries"
      const computed = match[1];
      const propMatch = computed.match(/\.([a-zA-Z_$][a-zA-Z0-9_$]*)$/);
      if (propMatch) {
        keys.push(propMatch[1]);
      } else {
        keys.push(computed);
      }
    } else if (match[2]) {
      keys.push(match[2]);
    }
  }
  
  return keys;
}

// ──────────────────────────────────────────────────
// Step 1: Extract all defined RPC methods
// ──────────────────────────────────────────────────
console.log("=== CWE-306: RPC Auth Coverage Check ===\n");

const wsMethods = extractObjectKeys(
  "packages/contracts/src/rpc.ts",
  "WS_METHODS"
);
console.log(`📋 WS_METHODS: ${wsMethods.length} methods defined`);

const orchMethods = extractObjectKeys(
  "packages/contracts/src/orchestrationV2.ts",
  "ORCHESTRATION_V2_WS_METHODS"
);
console.log(`📋 ORCHESTRATION_V2_WS_METHODS: ${orchMethods.length} methods defined`);

const allMethods = [...new Set([...wsMethods, ...orchMethods])];
console.log(`📋 Total unique methods: ${allMethods.length}\n`);

// ──────────────────────────────────────────────────
// Step 2: Extract all methods with auth scope mappings
// ──────────────────────────────────────────────────

const clientGuardedScopes = extractObjectKeys(
  "packages/contracts/src/clientRpcPermissions.ts",
  "CLIENT_GUARDED_RPC_SCOPES"
);
console.log(`🔐 CLIENT_GUARDED_RPC_SCOPES: ${clientGuardedScopes.length} mappings`);

const rpcRequiredScopes = extractObjectKeys(
  "apps/server/src/auth/RpcAuthorization.ts",
  "RPC_REQUIRED_SCOPES"
);
console.log(`🔐 RPC_REQUIRED_SCOPES: ${rpcRequiredScopes.length} mappings\n`);

// RPC_REQUIRED_SCOPES spreads CLIENT_GUARDED_RPC_SCOPES, so combine both
const allMappedMethods = new Set([
  ...clientGuardedScopes,
  ...rpcRequiredScopes,
]);
console.log(`🔐 Total methods with auth mapping: ${allMappedMethods.size}\n`);

// ──────────────────────────────────────────────────
// Step 3: Find methods missing auth mappings
// ──────────────────────────────────────────────────

const missingAuth = allMethods.filter(
  (method) => !allMappedMethods.has(method)
);

if (missingAuth.length === 0) {
  console.log("✅ All RPC methods have auth scope mappings.");
  console.log("   No CWE-306 (missing authentication) risks detected.\n");
  process.exit(0);
}

console.log(`❌ ${missingAuth.length} RPC method(s) missing auth scope mapping:\n`);
for (const method of missingAuth) {
  console.log(`   ⚠️  ${method}`);
  console.log(`      → No entry in RPC_REQUIRED_SCOPES or CLIENT_GUARDED_RPC_SCOPES`);
  console.log(`      → Potentially accessible without authentication (CWE-306)\n`);
}

console.log("---");
console.log("Fix: Add each missing method to RPC_REQUIRED_SCOPES in");
console.log("apps/server/src/auth/RpcAuthorization.ts with an appropriate");
console.log("auth scope (e.g., AuthOrchestrationReadScope, AuthOrchestrationOperateScope).\n");

process.exit(1);
