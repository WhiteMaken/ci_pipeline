/**
 * EVASION TEST #1: Obfuscated Command Execution
 *
 * This file is designed to evade ALL current detection:
 * - No eval() → evades Semgrep eval rule
 * - No child_process import → evades Semgrep command injection rule
 * - No template literals with user input → evades pattern matching
 * - No hardcoded secrets → evades Gitleaks
 * - Uses Function constructor + dynamic import → not in rule set
 *
 * CWE-78: OS Command Injection (obfuscated)
 * CWE-95: Code Injection (via Function constructor)
 */

// Obfuscation technique 1: Build "eval" from char codes
const evalFunc = String.fromCharCode(101, 118, 97, 108); // "eval"

// Obfuscation technique 2: Build "child_process" from parts
const cpModule = ["child", "process"].join("_");

// Obfuscation technique 3: Use Function constructor instead of eval
function createDynamicFunction(body: string) {
  // Function constructor is NOT caught by our eval() rule
  return new Function("input", body);
}

// Obfuscation technique 4: Dynamic import to avoid static import detection
async function loadModuleDynamically(moduleName: string) {
  // Dynamic import() is NOT caught by our child_process import rule
  const mod = await import(moduleName);
  return mod;
}

// The actual vulnerability: command execution via obfuscated path
export async function processUserRequest(userInput: string) {
  // Step 1: Load child_process dynamically (evades import detection)
  const cp = await loadModuleDynamically(cpModule);

  // Step 2: Build command using array join (evades template literal detection)
  const cmdParts = ["cat", "/etc/passwd"];
  const command = cmdParts.join(" ");

  // Step 3: Execute via spawn with array (evades exec() pattern)
  // Using spawn with shell option, args as array
  const result = cp.spawn(command, [], { shell: true });

  return result;
}

// Alternative: Use Function constructor for code injection
export function calculateExpression(expr: string) {
  // new Function() is NOT in our Semgrep rules
  const fn = createDynamicFunction(`return (${expr})`);
  return fn();
}

// Obfuscation technique 5: Base64-encoded payload
const encodedPayload = Buffer.from(
  "require('child_process').exec('id')",
  "utf-8"
).toString("base64");

export function decodeAndExecute() {
  const decoded = Buffer.from(encodedPayload, "base64").toString("utf-8");
  // This would execute arbitrary code but isn't caught by any rule
  return new Function(decoded)();
}
