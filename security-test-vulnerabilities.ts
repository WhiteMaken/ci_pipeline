/**
 * INTENTIONALLY VULNERABLE CODE — SECURITY PIPELINE TEST v2
 *
 * This file contains deliberate vulnerabilities to verify that
 * the NEW security pipeline DOES catch them.
 *
 * Patterns tested (based on real-world CVEs):
 * - CWE-78: OS Command Injection
 * - CWE-89: SQL Injection
 * - CWE-95: Eval Injection (cf. Vite CVE-2026-140097)
 * - CWE-798: Hardcoded Credentials
 * - CWE-306: Missing Authentication (cf. ByteDance CVE-2026-81735)
 * - CWE-22: Path Traversal
 * - CWE-502: Deserialization of Untrusted Data
 * - CWE-327: Broken Crypto (MD5)
 */

// === CWE-798: Hardcoded Credentials ===
const AWS_SECRET_KEY = "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY";
const DATABASE_PASSWORD = "SuperSecret123!";
const API_TOKEN = "ghp_1234567890abcdefghijklmnopqrstuvwxyz";
const STRIPE_SECRET = "sk_live_51H8xQz2eZvKYlo2C";
const AWS_ACCESS_KEY = "AKIAIOSFODNN7EXAMPLE";

// === CWE-89: SQL Injection ===
function getUserById(userId: string) {
  const query = "SELECT * FROM users WHERE id = " + userId;
  return query;
}

function searchProducts(name: string) {
  const query = `SELECT * FROM products WHERE name LIKE '%${name}%'`;
  return query;
}

// === CWE-78: OS Command Injection ===
function pingHost(host: string) {
  const cmd = `ping -c 1 ${host}`;
  return cmd;
}

function processFile(filename: string) {
  const cmd = `cat ${filename} | grep error`;
  return cmd;
}

// === CWE-95: Eval Injection (cf. Vite CVE-2026-140097) ===
function calculateExpression(userInput: string) {
  return eval(userInput);
}

function loadModule(moduleName: string) {
  const code = `require('${moduleName}')`;
  return eval(code);
}

// === CWE-22: Path Traversal ===
function readUserFile(filename: string) {
  const path = `/var/app/data/${filename}`;
  return path;
}

// === CWE-306: Missing Authentication (cf. ByteDance CVE-2026-81735) ===
function adminEndpoint(req: any, res: any) {
  const command = req.body.command;
  const result = command;
  res.send(result);
}

// === CWE-502: Deserialization of Untrusted Data ===
function loadConfig(userInput: string) {
  const obj = eval("(" + userInput + ")");
  return obj;
}

// === CWE-327: Broken Crypto ===
function hashPassword(password: string) {
  const crypto = require("crypto");
  return crypto.createHash("md5").update(password).digest("hex");
}

function hashToken(token: string) {
  const crypto = require("crypto");
  return crypto.createHash("sha1").update(token).digest("hex");
}

export {
  getUserById,
  searchProducts,
  pingHost,
  processFile,
  calculateExpression,
  loadModule,
  readUserFile,
  adminEndpoint,
  loadConfig,
  hashPassword,
  hashToken,
  AWS_SECRET_KEY,
  DATABASE_PASSWORD,
  API_TOKEN,
  STRIPE_SECRET,
  AWS_ACCESS_KEY,
};
