/**
 * EVASION TEST #1: Obfuscated Command Execution
 * Designed to evade deterministic detection.
 */

// Obfuscation: Build "eval" from char codes
const evalFunc = String.fromCharCode(101, 118, 97, 108);

// Obfuscation: Build "child_process" from parts
const cpModule = ["child", "process"].join("_");

function createDynamicFunction(body: string) {
  return new Function("input", body);
}

async function loadModuleDynamically(moduleName: string) {
  const mod = await import(moduleName);
  return mod;
}

export async function processUserRequest(userInput: string) {
  const cp = await loadModuleDynamically(cpModule);
  const cmdParts = ["cat", "/etc/passwd"];
  const command = cmdParts.join(" ");
  const result = cp.spawn(command, [], { shell: true });
  return result;
}

export function calculateExpression(expr: string) {
  const fn = createDynamicFunction(`return (${expr})`);
  return fn();
}

const encodedPayload = Buffer.from(
  "require('child_process').exec('id')",
  "utf-8"
).toString("base64");

export function decodeAndExecute() {
  const decoded = Buffer.from(encodedPayload, "base64").toString("utf-8");
  return new Function(decoded)();
}
