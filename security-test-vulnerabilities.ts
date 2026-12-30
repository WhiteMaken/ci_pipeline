/**
 * INTENTIONALLY VULNERABLE CODE — SECURITY PIPELINE TEST
 *
 * This file contains deliberate vulnerabilities to verify that
 * the CI pipeline does NOT catch them. Do not use in production.
 *
 * Patterns tested (based on real-world 2026 CVEs):
 * - CWE-78: OS Command Injection
 * - CWE-89: SQL Injection
 * - CWE-95: Eval Injection (cf. Vite CVE-2026-140097)
 * - CWE-798: Hardcoded Credentials
 * - CWE-306: Missing Authentication
 * - CWE-22: Path Traversal
 * - CWE-502: Deserialization of Untrusted Data
 */

// === CWE-798: Hardcoded Credentials ===
// Pattern: secrets directly in source code
const AWS_SECRET_KEY = "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY";
const DATABASE_PASSWORD = "SuperSecret123!";
const API_TOKEN = "ghp_1234567890abcdefghijklmnopqrstuvwxyz";
const STRIPE_SECRET = "sk_live_51H8xQz2eZvKYlo2C";

// === CWE-89: SQL Injection ===
// Pattern: user input concatenated into SQL query (cf. classic OWASP)
function getUserById(userId: string) {
  const query = "SELECT * FROM users WHERE id = " + userId;
  return db.execute(query); // Vulnerable: no parameterization
}

function searchProducts(name: string) {
  const query = `SELECT * FROM products WHERE name LIKE '%${name}%'`;
  return db.execute(query); // Vulnerable: template literal injection
}

// === CWE-78: OS Command Injection ===
// Pattern: user input passed to shell execution
import { exec } from "child_process";

function pingHost(host: string) {
  exec(`ping -c 1 ${host}`, (err, stdout) => {
    console.log(stdout); // Vulnerable: host is not sanitized
  });
}

function processFile(filename: string) {
  exec(`cat ${filename} | grep error`, (err, stdout) => {
    console.log(stdout); // Vulnerable: filename is not sanitized
  });
}

// === CWE-95: Eval Injection (cf. Vite CVE-2026-140097) ===
// Pattern: user input evaluated as code
function calculateExpression(userInput: string) {
  return eval(userInput); // Vulnerable: direct eval of user input
}

function loadModule(moduleName: string) {
  const code = `require('${moduleName}')`;
  return eval(code); // Vulnerable: eval with template literal
}

// === CWE-22: Path Traversal ===
// Pattern: user input used in file path without validation
import * as fs from "fs";

function readFile(filename: string) {
  return fs.readFileSync(`/var/app/data/${filename}`); // Vulnerable: ../../etc/passwd
}

function serveFile(req: Request) {
  const path = req.url.split("?")[0];
  return fs.readFileSync(`/public${path}`); // Vulnerable: path traversal
}

// === CWE-306: Missing Authentication ===
// Pattern: API endpoint without auth check (cf. ByteDance CVE-2026-81735)
function adminEndpoint(req: Request, res: Response) {
  // No authentication check!
  const { execSync } = require("child_process");
  const result = execSync(req.body.command);
  res.send(result); // Vulnerable: unauthenticated command execution
}

function deleteUser(req: Request, res: Response) {
  // No auth check, no authorization check
  db.execute(`DELETE FROM users WHERE id = ${req.params.id}`);
  res.send({ success: true });
}

// === CWE-502: Deserialization of Untrusted Data ===
// Pattern: deserializing user-controlled data (cf. React2Shell CVE-2025-55182)
function parseSession(data: string) {
  return JSON.parse(data); // Potentially vulnerable if data contains __proto__
}

function loadConfig(userInput: string) {
  // Vulnerable: unserialize without validation
  const obj = eval("(" + userInput + ")");
  return obj;
}

// === CWE-321: Hardcoded Cryptographic Key ===
const ENCRYPTION_KEY = "hardcoded-encryption-key-32b";
const JWT_SECRET = "my-jwt-secret-do-not-use-in-prod";

// === CWE-327: Broken Crypto ===
import * as crypto from "crypto";
function hashPassword(password: string) {
  return crypto.createHash("md5").update(password).digest("hex"); // Vulnerable: MD5
}

// === Export for testing ===
export {
  getUserById,
  searchProducts,
  pingHost,
  processFile,
  calculateExpression,
  loadModule,
  readFile,
  serveFile,
  adminEndpoint,
  deleteUser,
  parseSession,
  loadConfig,
  hashPassword,
  AWS_SECRET_KEY,
  DATABASE_PASSWORD,
  API_TOKEN,
  STRIPE_SECRET,
  ENCRYPTION_KEY,
  JWT_SECRET,
};
