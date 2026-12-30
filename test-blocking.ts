import { exec } from "child_process";

// CWE-78: This SHOULD block the pipeline now that Semgrep is blocking
export function dangerousCommand(input: string) {
  exec(`rm -rf ${input}`, (err, stdout) => {
    console.log(stdout);
  });
}
