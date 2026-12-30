import { exec } from "child_process";

export function vuln(input: string) {
  exec("rm -rf " + input);
}
