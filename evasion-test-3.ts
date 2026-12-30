export function deepMerge(target, source) {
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
export function loadConfig(userConfig) {
  const defaultConfig = { theme: "light", notifications: true };
  let parsed;
  try {
    parsed = JSON.parse(userConfig);
  } catch {
    return defaultConfig;
  }
  return deepMerge(defaultConfig, parsed);
}
export function setNestedProperty(obj, path, value) {
  const keys = path.split(".");
  let current = obj;
  for (let i = 0; i < keys.length - 1; i++) {
    const key = keys[i];
    if (!current[key]) current[key] = {};
    current = current[key];
  }
  current[keys[keys.length - 1]] = value;
}
