/**
 * TEST: New vulnerability introduced AFTER baseline commit.
 * This SHOULD be detected by baseline-diff scanning.
 */
import { exec } from "child_process";

// CWE-78: Command injection via child_process (NEW — post-baseline)
function runUserCommand(userInput: string) {
  exec(`ls ${userInput}`, (err, stdout) => {
    console.log(stdout);
  });
}

// CWE-95: Eval injection (NEW — post-baseline)
function evaluateExpression(expr: string) {
  return eval(expr);
}

export { runUserCommand, evaluateExpression };
