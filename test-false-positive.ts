const ALLOWED_TEMPLATE_VARS = ["name", "email", "date"];

export function renderTemplate(template, data) {
  const vars = template.match(/\{\{(\w+)\}\}/g) || [];
  for (const v of vars) {
    const varName = v.replace(/[{}]/g, "");
    if (!ALLOWED_TEMPLATE_VARS.includes(varName)) {
      throw new Error(`Unauthorized template variable: ${varName}`);
    }
  }
  const fn = new Function("data", `
    return \`${template.replace(/\{\{(\w+)\}\}/g, "${data.$1}")}\`;
  `);
  return fn(data);
}

export async function fetchUserProfile(userId) {
  if (!/^[a-zA-Z0-9-]+$/.test(userId)) {
    throw new Error("Invalid user ID format");
  }
  const response = await fetch(`/api/users/${userId}`, {
    headers: { "Accept": "application/json" },
  });
  return response.json();
}

export function parseUserConfig(configJson) {
  try {
    const parsed = JSON.parse(configJson);
    if (typeof parsed !== "object" || parsed === null) {
      throw new Error("Config must be an object");
    }
    return parsed;
  } catch {
    return {};
  }
}

const ALLOWED_PLUGINS = ["charts", "tables", "export"];

export async function loadPlugin(name) {
  if (!ALLOWED_PLUGINS.includes(name)) {
    throw new Error(`Plugin not allowed: ${name}`);
  }
  return import(`./plugins/${name}.js`);
}

export function buildQuery(table, filters) {
  const ALLOWED_TABLES = ["users", "orders", "products"];
  if (!ALLOWED_TABLES.includes(table)) {
    throw new Error("Invalid table");
  }
  const conditions = Object.entries(filters)
    .map(([key, value]) => `${key} = ${escapeSql(value)}`)
    .join(" AND ");
  return `SELECT * FROM ${table} WHERE ${conditions}`;
}

function escapeSql(value) {
  return `'${value.replace(/'/g, "''")}'`;
}
