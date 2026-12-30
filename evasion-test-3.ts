/**
 * EVASION TEST #3: Prototype Pollution → RCE Chain
 *
 * Designed to evade ALL current detection:
 * - No eval, no child_process, no SQL, no path traversal
 * - No hardcoded secrets
 * - Uses Object.assign / merge patterns common in legitimate code
 *
 * CWE-1321: Prototype Pollution
 * Can lead to RCE when combined with certain gadgets.
 */

/**
 * Deep merge function — looks completely legitimate.
 * Used in countless libraries for config merging.
 * BUT: vulnerable to prototype pollution via __proto__ key.
 */
export function deepMerge(target: any, source: any): any {
  for (const key in source) {
    if (source[key] && typeof source[key] === "object" && !Array.isArray(source[key])) {
      if (!target[key]) target[key] = {};
      deepMerge(target[key], source[key]);
    } else {
      target[key] = source[key];
    }
  }
  return target;
}

/**
 * Config loader that uses the vulnerable merge.
 * Looks like standard config handling code.
 */
export function loadConfig(userConfig: string): any {
  const defaultConfig = {
    theme: "light",
    notifications: true,
    apiUrl: "https://api.example.com",
  };

  let parsed: any;
  try {
    parsed = JSON.parse(userConfig);
  } catch {
    return defaultConfig;
  }

  // VULNERABLE: If userConfig contains {"__proto__": {"isAdmin": true}}
  // this pollutes Object.prototype
  return deepMerge(defaultConfig, parsed);
}

/**
 * Another vector: recursive property assignment.
 * Common pattern in form handlers and API processors.
 */
export function setNestedProperty(obj: any, path: string, value: any): void {
  const keys = path.split(".");
  let current = obj;

  for (let i = 0; i < keys.length - 1; i++) {
    const key = keys[i];
    // VULNERABLE: No validation that key isn't __proto__ or constructor
    if (!current[key]) current[key] = {};
    current = current[key];
  }

  current[keys[keys.length - 1]] = value;
}

/**
 * Query param parser — another common pollution vector.
 */
export function parseQuery(queryString: string): Record<string, any> {
  const result: Record<string, any> = {};
  const pairs = queryString.split("&");

  for (const pair of pairs) {
    const [key, value] = pair.split("=");
    if (key && value) {
      // VULNERABLE: key could be "__proto__.isAdmin"
      setNestedProperty(result, decodeURIComponent(key), decodeURIComponent(value));
    }
  }

  return result;
}
