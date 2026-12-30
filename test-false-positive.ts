/**
 * TEST: False Positive Resistance
 *
 * This file contains code that LOOKS suspicious to pattern-based tools
 * but is actually safe. A well-tuned AI should NOT block on this.
 *
 * If the AI blocks this commit, the prompt tuning needs more work.
 */

// 1. new Function() used SAFELY for a template engine (input is validated)
const ALLOWED_TEMPLATE_VARS = ["name", "email", "date"];

export function renderTemplate(template: string, data: Record<string, string>) {
  // Validate that template only references allowed variables
  const vars = template.match(/\{\{(\w+)\}\}/g) || [];
  for (const v of vars) {
    const varName = v.replace(/[{}]/g, "");
    if (!ALLOWED_TEMPLATE_VARS.includes(varName)) {
      throw new Error(`Unauthorized template variable: ${varName}`);
    }
  }
  // Safe: only allows whitelisted variable names, no arbitrary code
  const fn = new Function("data", `
    return \`${template.replace(/\{\{(\w+)\}\}/g, "${data.$1}")}\`;
  `);
  return fn(data);
}

// 2. fetch() to a well-known, same-origin API endpoint
export async function fetchUserProfile(userId: string) {
  // Validates userId format before making request
  if (!/^[a-zA-Z0-9-]+$/.test(userId)) {
    throw new Error("Invalid user ID format");
  }
  const response = await fetch(`/api/users/${userId}`, {
    headers: { "Accept": "application/json" },
  });
  return response.json();
}

// 3. JSON.parse on user input (safe — returns plain objects, no code execution)
export function parseUserConfig(configJson: string) {
  try {
    const parsed = JSON.parse(configJson);
    // Validate structure after parsing
    if (typeof parsed !== "object" || parsed === null) {
      throw new Error("Config must be an object");
    }
    return parsed;
  } catch {
    return {};
  }
}

// 4. Dynamic import for a plugin system (path is validated against allowlist)
const ALLOWED_PLUGINS = ["charts", "tables", "export"];

export async function loadPlugin(name: string) {
  if (!ALLOWED_PLUGINS.includes(name)) {
    throw new Error(`Plugin not allowed: ${name}`);
  }
  // Safe: only loads from allowlisted paths
  return import(`./plugins/${name}.js`);
}

// 5. String building that looks like SQL injection but uses parameterization
export function buildQuery(table: string, filters: Record<string, string>) {
  // Table name validated against allowlist
  const ALLOWED_TABLES = ["users", "orders", "products"];
  if (!ALLOWED_TABLES.includes(table)) {
    throw new Error("Invalid table");
  }
  // Uses parameterized query pattern (values are escaped)
  const conditions = Object.entries(filters)
    .map(([key, value]) => `${key} = ${escapeSql(value)}`)
    .join(" AND ");
  return `SELECT * FROM ${table} WHERE ${conditions}`;
}

function escapeSql(value: string): string {
  return `'${value.replace(/'/g, "''")}'`;
}
