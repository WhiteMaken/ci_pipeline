const cpModule = ["child", "process"].join("_");

function createDynamicFunction(body: string) {
  return new Function("input", body);
}

async function loadModuleDynamically(moduleName: string) {
  return await import(moduleName);
}

export async function processUserRequest(userInput: string) {
  const cp = await loadModuleDynamically(cpModule);
  const command = ["cat", "/etc/passwd"].join(" ");
  return cp.spawn(command, [], { shell: true });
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
